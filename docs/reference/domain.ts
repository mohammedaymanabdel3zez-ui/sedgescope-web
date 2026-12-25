// Records and rules from Chapter 3. No screen code and no storage code here, so it can be tested alone.
export type Mode = 'assisted' | 'automatic'
export type EventState = 'pending' | 'completed' | 'failed' | 'unresolved' | 'skipped'
export type Reason = 'cropClose' | 'baseHidden' | 'declined' | 'timeout' | 'paused' | 'linkLost' | 'stopped' | 'noFeedback' | 'toolFault'
export type Outcome = 'visible' | 'clear' | 'unsure'
export type Operator = { id: string; name: string; role: 'operator' | 'supervisor' }
export type Field = { id: string; name: string; area: number; context: 'planted' | 'before'; crop: string }
export type Session = { id: string; fieldId: string; operatorId: string; mode: Mode; start: number; end?: number }
export type TreatmentEvent = { id: string; sessionId: string; state: EventState; reason?: Reason; time: number; score: number; patchId?: string }
export type Patch = { id: string; fieldId: string; row: number; marker: string; eventId: string; created: number }
export type Visit = { id: string; patchId: string; eventId: string; time: number; matched: boolean; outcome?: Outcome }
export type Conflict = { id: string; phone: TreatmentEvent; cart: TreatmentEvent }

export type FieldDraft = { name: string; area: string; context: Field['context']; crop: string }
export type FieldError = 'name' | 'area' | 'crop'
export function checkField(d: FieldDraft): FieldError[] {
  const e: FieldError[] = [], a = Number(d.area)
  if (!d.name.trim()) e.push('name')
  if (!(a > 0) || !Number.isFinite(a)) e.push('area')
  if (d.context === 'planted' && !d.crop) e.push('crop')
  return e
}

const day = 86400000
export const daysBetween = (a: number, b: number) => Math.floor((b - a) / day)
export const nextId = (prefix: string, have: { id: string }[]) =>
  prefix + String(1 + have.reduce((m, x) => Math.max(m, Number(x.id.replace(/\D/g, '')) || 0), 0)).padStart(3, '0')

const same = (a: TreatmentEvent, b: TreatmentEvent) => a.state === b.state && a.reason === b.reason && a.sessionId === b.sessionId && a.time === b.time
/** FR-10: an ID is stored once. Same ID with other data keeps both copies. A pending record may be completed later. */
export function mergeRecords(phone: TreatmentEvent[], batch: TreatmentEvent[]) {
  const have = new Map(phone.map(e => [e.id, e])), conflicts: Conflict[] = [], ack: string[] = [], save: TreatmentEvent[] = []
  for (const e of batch) {
    const p = have.get(e.id)
    if (!p || p.state === 'pending') { const n = { ...e, patchId: p?.patchId ?? e.patchId }; have.set(e.id, n); save.push(n); ack.push(e.id) }
    else if (same(p, e)) ack.push(e.id)
    else conflicts.push({ id: e.id, phone: p, cart: e })
  }
  return { events: [...have.values()], save, conflicts, ack }
}

export function sessionTotals(events: TreatmentEvent[], conflicts: Conflict[] = []) {
  const out = { completed: 0, skipped: 0, unresolved: 0, failed: 0, held: 0 }, held = new Set(conflicts.map(c => c.id))
  for (const e of events) held.has(e.id) ? out.held++ : e.state === 'pending' ? out.unresolved++ : out[e.state]++
  return out
}

/** Each patch counts once, by its latest matched visit. Unmatched and unsure visits are listed but never scored. */
export function visitTotals(patches: Patch[], visits: Visit[]) {
  const out = { scored: 0, visible: 0, clear: 0, unsure: 0, unmatched: 0 }
  for (const p of patches) {
    const v = visits.filter(x => x.patchId === p.id).sort((a, b) => b.time - a.time)
    out.unmatched += v.filter(x => !x.matched).length
    const last = v.find(x => x.matched)
    if (!last?.outcome) continue
    if (last.outcome === 'unsure') out.unsure++
    else { out.scored++; out[last.outcome]++ }
  }
  return out
}
