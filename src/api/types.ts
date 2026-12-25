// The shapes the backend sends. The same list is in docs/API.md. Change both together.
export type EventState = 'pending' | 'completed' | 'failed' | 'unresolved' | 'skipped'
export type Outcome = 'visible' | 'clear' | 'unsure'

export type Field = { id: string; name: string; crop: string | null; areaFeddan: number; rows: number }

export type Visit = { id: string; time: string; matched: boolean; outcome: Outcome | null }

/** `along` is the distance down the row, from 0 (start) to 1 (end). */
export type Patch = { id: string; label: string; row: number; along: number; marker: string; treatedAt: string; visits: Visit[] }

export type SessionSummary = { id: string; cart: string; decisions: number; startedAt: string }

/** The cart and the phone hold different data under the same event ID. */
export type Conflict = { eventId: string; sessionId: string; phone: EventState; cart: EventState }

/** Everything the Field tab needs, in one request. */
export type FieldOverview = { field: Field; patches: Patch[]; sessions: SessionSummary[]; conflicts: Conflict[] }

export type Reason = 'cropClose' | 'baseHidden' | 'declined' | 'timeout' | 'paused' | 'linkLost' | 'stopped' | 'noFeedback' | 'toolFault'

/** What one side, the cart or the phone, holds for an event. */
export type EventVersion = { state: EventState; reason: Reason | null; time: string }

/** Either one agreed record, or both versions when the cart and the phone disagree. Never both. */
export type SessionEvent = { id: string; patch: { id: string; label: string } | null } & (
  | { record: EventVersion; conflict: null }
  | { record: null; conflict: { phone: EventVersion; cart: EventVersion } }
)

export type SessionPage = { items: SessionSummary[]; hasMore: boolean }
export type SessionDetail = { fieldId: string; session: SessionSummary; events: SessionEvent[] }

/** A visit in the list for the whole field, with what the row needs to know about its patch. */
export type FieldVisit = Visit & { patch: { id: string; label: string; treatedAt: string } }
export type VisitPage = { items: FieldVisit[]; hasMore: boolean }
