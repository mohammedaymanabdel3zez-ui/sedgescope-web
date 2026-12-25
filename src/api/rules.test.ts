import { expect, test } from 'vitest'
import { byTime, daysBetween, patchStatus, sessionTotals, summary, visitKind } from './rules'
import type { EventState, Patch, SessionEvent, Visit } from './types'

const visit = (day: string, matched: boolean, outcome: Visit['outcome']): Visit => ({ id: day, time: `2026-12-${day}T09:00:00Z`, matched, outcome })
const patch = (...visits: Visit[]): Patch => ({ id: 'P', label: 'P', row: 1, along: 0, marker: 'A', treatedAt: '2026-12-01T09:00:00Z', visits })

test('a visit with a missing marker is never scored', () => {
  const p = patch(visit('15', false, 'clear'))
  expect(patchStatus(p)).toBe('unmatched')
  expect(summary([p]).scored).toBe(0)
})

test('the latest matched visit decides, whatever the order', () => {
  expect(patchStatus(patch(visit('20', true, 'visible'), visit('10', true, 'clear')))).toBe('regrown')
  expect(patchStatus(patch(visit('10', true, 'visible'), visit('20', false, 'clear')))).toBe('regrown')
})

test('unsure is listed but not scored, and each patch counts once', () => {
  const s = summary([patch(visit('15', true, 'unsure')), patch(visit('10', true, 'clear'), visit('15', true, 'visible'))])
  expect(s).toEqual({ scored: 1, regrown: 1, longest: 14 })
})

test('no visits gives no days', () => {
  expect(patchStatus(patch())).toBe('waiting')
  expect(summary([patch()])).toEqual({ scored: 0, regrown: 0, longest: null })
})

test('days are calendar days', () => {
  expect(daysBetween('2026-12-01T09:20:00Z', '2026-12-15T09:10:00Z')).toBe(14)
})

const event = (id: string, state: EventState, time = '2026-12-01T09:00:00Z'): SessionEvent => ({ id, patch: null, record: { state, reason: null, time }, conflict: null })
const disputed: SessionEvent = { id: 'E9', patch: null, record: null, conflict: {
  phone: { state: 'unresolved', reason: 'noFeedback', time: '2026-12-01T08:00:00Z' }, cart: { state: 'completed', reason: null, time: '2026-12-01T10:00:00Z' } } }

test('an event with two versions is never counted as finished', () => {
  expect(sessionTotals([event('E1', 'completed'), disputed])).toEqual({ completed: 1, skipped: 0, unresolved: 0, failed: 0, held: 1 })
})

test('a pending event counts as not confirmed', () => {
  expect(sessionTotals([event('E1', 'pending'), event('E2', 'skipped')])).toEqual({ completed: 0, skipped: 1, unresolved: 1, failed: 0, held: 0 })
})

test('events are listed by time and the input is not changed', () => {
  const list = [event('E2', 'completed', '2026-12-01T09:30:00Z'), event('E1', 'completed'), disputed]
  expect(byTime(list).map(e => e.id)).toEqual(['E9', 'E1', 'E2'])
  expect(list[0].id).toBe('E2')
})

test('a visit with a missing marker never shows an outcome', () => {
  expect(visitKind(visit('15', false, 'clear'))).toBe('unmatched')
  expect(visitKind(visit('15', true, 'clear'))).toBe('clear')
  expect(visitKind(visit('15', true, null))).toBe('unsure')
})
