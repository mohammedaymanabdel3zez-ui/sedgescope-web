import type { Mode, Reason, TreatmentEvent } from './domain'

export type CartState = 'idle' | 'inspecting' | 'blocked' | 'awaiting' | 'pending' | 'result' | 'paused' | 'linkLost' | 'stopped'
export type Check = 'camera' | 'calibration' | 'guard' | 'stop' | 'storage'
export type Snapshot = {
  paired: boolean; code: string; state: CartState; linkUp: boolean; ready: boolean; sessionId?: string
  target?: { id: string; score: number; reason?: Reason }; last?: TreatmentEvent; unsent: number
  checks: Record<Check, boolean>; feedback: boolean
}
/** What the phone may ask of a cart. There is deliberately no confirm() or stop() here: both exist only on the equipment. */
export interface CartLink {
  subscribe(fn: () => void): () => void
  get(): Snapshot
  pair(code: string): Promise<boolean>
  unpair(): void
  preflight(): Promise<Record<Check, boolean>>
  start(sessionId: string, mode: Mode, firstEvent: number): boolean
  skip(): void
  next(): void
  pause(): void
  resume(): boolean
  end(): void
  batch(): TreatmentEvent[]
  ack(ids: string[]): void
}
export const TIMES = { look: 1700, confirm: 25000, cycle: 1500, radio: 600 }
const plan: (Reason | undefined)[] = [undefined, 'cropClose', undefined, 'baseHidden']
const wait = (ms: number) => new Promise(r => setTimeout(r, ms))

/** Stand-in for the real cart. A Bluetooth or Wi-Fi class with the same CartLink methods will replace it. */
export class DemoCart implements CartLink {
  private s: Snapshot = { paired: false, code: '4186', state: 'idle', linkUp: true, ready: false, unsent: 0, feedback: true, checks: { camera: true, calibration: true, guard: true, stop: true, storage: true } }
  private subs = new Set<() => void>(); private timer?: ReturnType<typeof setTimeout>; private log = new Map<string, TreatmentEvent>(); private n = 0; private step = 0
  subscribe = (fn: () => void) => { this.subs.add(fn); return () => void this.subs.delete(fn) }
  get = () => this.s
  private set(p: Partial<Snapshot>) { this.s = { ...this.s, ...p, unsent: this.log.size }; this.subs.forEach(f => f()) }
  private after(ms: number, fn: () => void) { clearTimeout(this.timer); this.timer = setTimeout(fn, ms) }
  private write(state: TreatmentEvent['state'], reason?: Reason) {
    const t = this.s.target!, old = this.log.get(t.id)
    const e: TreatmentEvent = { id: t.id, sessionId: this.s.sessionId!, state, reason, score: t.score, time: old?.time ?? Date.now() }
    this.log.set(e.id, e); return e
  }
  private look() { this.set({ state: 'inspecting', target: undefined }); this.after(TIMES.look, () => this.found()) }
  private found() {
    const reason = plan[this.step++ % plan.length], target = { id: 'E' + String(this.n++).padStart(3, '0'), score: 0.8 + (this.step * 7 % 15) / 100, reason }
    this.s = { ...this.s, target }
    if (reason) return this.set({ state: 'blocked', last: this.write('skipped', reason) })
    this.set({ state: 'awaiting' }); this.after(TIMES.confirm, () => { this.set({ last: this.write('skipped', 'timeout') }); this.look() })
  }
  async pair(code: string) { await wait(TIMES.radio); const ok = code === this.s.code; this.set({ paired: ok, state: 'idle', linkUp: true }); return ok }
  unpair() { clearTimeout(this.timer); this.set({ paired: false, ready: false, state: 'idle', sessionId: undefined, target: undefined }) }
  async preflight() { await wait(TIMES.radio); const ready = this.s.linkUp && this.s.state !== 'stopped' && Object.values(this.s.checks).every(Boolean); this.set({ ready }); return this.s.checks }
  start(sessionId: string, mode: Mode, first: number) {
    if (mode === 'automatic' || !this.s.paired || !this.s.ready || this.s.state !== 'idle') return false
    this.n = first; this.set({ sessionId }); this.look(); return true
  }
  skip() { if (this.s.state === 'awaiting') { this.set({ last: this.write('skipped', 'declined') }); this.look() } }
  next() { if (this.s.state === 'blocked' || this.s.state === 'result') this.look() }
  pause() {
    if (!['inspecting', 'awaiting', 'blocked', 'result'].includes(this.s.state)) return
    clearTimeout(this.timer); if (this.s.state === 'awaiting') this.write('skipped', 'paused'); this.set({ state: 'paused', ready: false, target: undefined })
  }
  resume() { if (this.s.state !== 'paused' || !this.s.ready || !this.s.linkUp) return false; this.look(); return true }
  end() { if (this.s.state === 'pending') return; clearTimeout(this.timer); if (this.s.state === 'awaiting') this.write('skipped', 'stopped'); this.set({ state: this.s.state === 'stopped' ? 'stopped' : 'idle', sessionId: undefined, target: undefined, ready: false }) }
  batch() { return this.s.linkUp ? [...this.log.values()] : [] }
  ack(ids: string[]) { ids.forEach(i => this.log.get(i)?.state !== 'pending' && this.log.delete(i)); this.set({}) }

  // ---- buttons on the equipment
  confirm(id: string) {
    if (this.s.state !== 'awaiting' || this.s.target?.id !== id || !this.s.linkUp || !Object.values(this.s.checks).every(Boolean)) return false
    clearTimeout(this.timer); this.set({ state: 'pending', last: this.write('pending') })
    this.after(TIMES.cycle, () => {
      if (this.s.feedback) this.set({ last: this.write('completed'), state: this.s.linkUp ? 'result' : 'linkLost' })
      else this.set({ last: this.write('unresolved', 'noFeedback'), state: 'stopped', ready: false })
    }); return true
  }
  stop() {
    if (this.s.state === 'stopped') return
    clearTimeout(this.timer)
    const last = this.s.state === 'pending' ? this.write('unresolved', 'stopped') : this.s.state === 'awaiting' ? this.write('skipped', 'stopped') : undefined
    this.set({ state: 'stopped', ready: false, last })
  }
  reset() { if (this.s.state === 'stopped') this.set({ state: this.s.sessionId ? 'paused' : 'idle', ready: false, target: undefined }) }
  setLink(linkUp: boolean) {
    if (linkUp) return this.set({ linkUp, ready: false, state: this.s.state === 'linkLost' ? (this.s.sessionId ? 'paused' : 'idle') : this.s.state })
    if (this.s.state === 'awaiting') this.write('skipped', 'linkLost')
    if (this.s.state === 'pending' || this.s.state === 'stopped') return this.set({ linkUp })     // a started cycle finishes on the cart
    clearTimeout(this.timer); this.set({ linkUp, ready: false, target: undefined, state: this.s.sessionId ? 'linkLost' : this.s.state })
  }
  toggleCheck(c: Check) { this.set({ checks: { ...this.s.checks, [c]: !this.s.checks[c] }, ready: false }) }
  toggleFeedback() { this.set({ feedback: !this.s.feedback }) }
}
export const cart = new DemoCart()
