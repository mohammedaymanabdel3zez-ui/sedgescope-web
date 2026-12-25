import type { FieldOverview, SessionEvent } from './types'

// Invented records for building the screens. They are not field results.
export const samples: FieldOverview[] = [
  {
    field: { id: 'F01', name: 'North plot', crop: 'maize', areaFeddan: 1, rows: 11 },
    patches: [
      { id: 'P01', label: 'Patch 01', row: 3, along: 0.25, marker: 'B', treatedAt: '2026-12-01T09:20:00Z',
        visits: [{ id: 'V01', time: '2026-12-15T09:10:00Z', matched: true, outcome: 'visible' }] },
      { id: 'P02', label: 'Patch 02', row: 3, along: 0.47, marker: 'C', treatedAt: '2026-12-01T09:31:00Z',
        visits: [{ id: 'V02', time: '2026-12-15T09:25:00Z', matched: false, outcome: null }] },
      { id: 'P03', label: 'Patch 03', row: 3, along: 0.72, marker: 'D', treatedAt: '2026-12-01T09:44:00Z', visits: [] },
    ],
    sessions: [{ id: 'S01', cart: 'Cart 01', decisions: 3, startedAt: '2026-12-01T09:00:00Z' }],
    conflicts: [{ eventId: 'E03', sessionId: 'S01', phone: 'unresolved', cart: 'completed' }],
  },
  {
    field: { id: 'F02', name: 'Canal plot', crop: 'tomato', areaFeddan: 2, rows: 8 },
    patches: [
      { id: 'P04', label: 'Patch 04', row: 2, along: 0.35, marker: 'A', treatedAt: '2026-12-03T08:15:00Z',
        visits: [{ id: 'V03', time: '2026-12-17T08:30:00Z', matched: true, outcome: 'clear' }] },
      { id: 'P05', label: 'Patch 05', row: 6, along: 0.6, marker: 'E', treatedAt: '2026-12-03T08:40:00Z', visits: [] },
    ],
    sessions: [{ id: 'S02', cart: 'Cart 01', decisions: 3, startedAt: '2026-12-03T08:00:00Z' }],
    conflicts: [],
  },
]

export const sampleEvents: Record<string, SessionEvent[]> = {
  S01: [
    { id: 'E01', patch: { id: 'P01', label: 'Patch 01' }, record: { state: 'completed', reason: null, time: '2026-12-01T09:20:00Z' }, conflict: null },
    { id: 'E02', patch: { id: 'P02', label: 'Patch 02' }, record: { state: 'completed', reason: null, time: '2026-12-01T09:31:00Z' }, conflict: null },
    { id: 'E03', patch: { id: 'P03', label: 'Patch 03' }, record: null, conflict: {
      phone: { state: 'unresolved', reason: 'noFeedback', time: '2026-12-01T09:44:00Z' },
      cart: { state: 'completed', reason: null, time: '2026-12-01T09:44:00Z' },
    } },
  ],
  S02: [
    { id: 'E04', patch: { id: 'P04', label: 'Patch 04' }, record: { state: 'completed', reason: null, time: '2026-12-03T08:15:00Z' }, conflict: null },
    { id: 'E05', patch: null, record: { state: 'skipped', reason: 'cropClose', time: '2026-12-03T08:27:00Z' }, conflict: null },
    { id: 'E06', patch: { id: 'P05', label: 'Patch 05' }, record: { state: 'completed', reason: null, time: '2026-12-03T08:40:00Z' }, conflict: null },
  ],
}
