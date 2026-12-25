import type { Outcome, Patch, SessionEvent, Visit } from './types'

const DAY = 86_400_000
const midnight = (t: string) => new Date(t).setHours(0, 0, 0, 0)
/** Calendar days, so a visit earlier in the day still counts as day 14. */
export const daysBetween = (from: string, to: string) => Math.round((midnight(to) - midnight(from)) / DAY)

/** Latest visit whose marker matched. Unmatched visits never count. */
export const lastMatched = (p: Patch): Visit | undefined =>
  p.visits.filter(v => v.matched).sort((a, b) => Date.parse(b.time) - Date.parse(a.time))[0]

/** The one visit of a patch that the totals use, if any. */
export function scoredVisit(p: Patch): Visit | undefined {
  const v = lastMatched(p)
  return v?.outcome === 'visible' || v?.outcome === 'clear' ? v : undefined
}

export type PatchStatus = 'regrown' | 'clear' | 'unsure' | 'unmatched' | 'waiting'

export function patchStatus(p: Patch): PatchStatus {
  const v = lastMatched(p)
  if (v) return v.outcome === 'visible' ? 'regrown' : v.outcome === 'clear' ? 'clear' : 'unsure'
  return p.visits.length ? 'unmatched' : 'waiting'
}

/** Each patch counts once. "Unsure" is listed but not scored. */
export function summary(patches: Patch[]) {
  const scored = patches.filter(p => ['regrown', 'clear'].includes(patchStatus(p)))
  const regrown = scored.filter(p => patchStatus(p) === 'regrown')
  const days = scored.map(p => daysBetween(p.treatedAt, lastMatched(p)!.time))
  return { scored: scored.length, regrown: regrown.length, longest: days.length ? Math.max(...days) : null }
}

/** An event with two versions is held out of every count. A pending event is not confirmed yet. */
export function sessionTotals(events: SessionEvent[]) {
  const out = { completed: 0, skipped: 0, unresolved: 0, failed: 0, held: 0 }
  for (const e of events) {
    if (e.conflict) out.held++
    else out[e.record.state === 'pending' ? 'unresolved' : e.record.state]++
  }
  return out
}

const eventTime = (e: SessionEvent) => e.conflict ? Math.min(Date.parse(e.conflict.phone.time), Date.parse(e.conflict.cart.time)) : Date.parse(e.record.time)
export const byTime = (events: SessionEvent[]) => [...events].sort((a, b) => eventTime(a) - eventTime(b))

export type VisitKind = 'unmatched' | Outcome
/** A missing marker wins over any outcome, because nobody knows which spot was seen. */
export const visitKind = (v: Visit): VisitKind => (v.matched ? v.outcome ?? 'unsure' : 'unmatched')
