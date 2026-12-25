import { useQuery } from '@tanstack/react-query'
import type { Field, FieldOverview, SessionDetail, SessionPage, VisitPage } from './types'

const base = import.meta.env.VITE_API_URL?.replace(/\/$/, '')
export const usingSampleData = !base

class ApiError extends Error {
  readonly status: number
  constructor(status: number, path: string) {
    super(`The server answered ${status} for ${path}`)
    this.status = status
  }
}

async function get<T>(path: string, signal: AbortSignal): Promise<T> {
  const res = await fetch(base + path, { signal, headers: { Accept: 'application/json' } })
  if (!res.ok) throw new ApiError(res.status, path)
  return res.json() as Promise<T>
}

/** A missing record is an answer, not a failure, so the page can say so. */
const orNull = (e: unknown) => {
  if (e instanceof ApiError && e.status === 404) return null
  throw e
}

async function fromSample<T>(pick: (s: typeof import('./sample')) => T): Promise<T> {
  const s = await import('./sample')
  await new Promise(r => setTimeout(r, 350)) // long enough to see the loading state while building
  return pick(s)
}

export const useFields = () =>
  useQuery({
    queryKey: ['fields'],
    queryFn: ({ signal }): Promise<Field[]> => (base ? get('/fields', signal) : fromSample(s => s.samples.map(x => x.field))),
  })

/** `null` when there is no field with this ID. */
export const useFieldOverview = (fieldId: string) =>
  useQuery({
    queryKey: ['field', fieldId, 'overview'],
    queryFn: ({ signal }): Promise<FieldOverview | null> =>
      base ? get<FieldOverview>(`/fields/${encodeURIComponent(fieldId)}/overview`, signal).catch(orNull) : fromSample(s => s.samples.find(x => x.field.id === fieldId) ?? null),
  })

export const useSessions = (fieldId: string, page: number) =>
  useQuery({
    queryKey: ['field', fieldId, 'sessions', page],
    queryFn: ({ signal }): Promise<SessionPage> =>
      base ? get(`/fields/${encodeURIComponent(fieldId)}/sessions?page=${page}`, signal) : fromSample(s => ({ items: page === 1 ? s.samples.find(x => x.field.id === fieldId)?.sessions ?? [] : [], hasMore: false })),
    // Keep the old page while the next one loads, but never show one field's sessions under another.
    placeholderData: (old, oldQuery) => (oldQuery?.queryKey[1] === fieldId ? old : undefined),
  })

export const useSession = (sessionId: string) =>
  useQuery({
    queryKey: ['session', sessionId],
    queryFn: ({ signal }): Promise<SessionDetail | null> =>
      base
        ? get<SessionDetail>(`/sessions/${encodeURIComponent(sessionId)}/events`, signal).catch(orNull)
        : fromSample(s => {
            const of = s.samples.find(x => x.sessions.some(y => y.id === sessionId))
            const session = of?.sessions.find(x => x.id === sessionId)
            return of && session ? { fieldId: of.field.id, session, events: s.sampleEvents[sessionId] ?? [] } : null
          }),
  })

export const useVisits = (fieldId: string, page: number, patchId: string) =>
  useQuery({
    queryKey: ['field', fieldId, 'visits', patchId, page],
    queryFn: ({ signal }): Promise<VisitPage> =>
      base
        ? get(`/fields/${encodeURIComponent(fieldId)}/visits?${new URLSearchParams({ page: String(page), ...(patchId && { patch: patchId }) })}`, signal)
        : fromSample(s => ({
            items: page > 1 ? [] : (s.samples.find(x => x.field.id === fieldId)?.patches ?? [])
              .filter(p => !patchId || p.id === patchId)
              .flatMap(({ id, label, treatedAt, visits }) => visits.map(v => ({ ...v, patch: { id, label, treatedAt } })))
              .sort((a, b) => Date.parse(b.time) - Date.parse(a.time)),
            hasMore: false,
          })),
    // Keep the old page while the next one loads, but never show one patch's or field's visits under another.
    placeholderData: (old, oldQuery) => (oldQuery?.queryKey[1] === fieldId && oldQuery.queryKey[3] === patchId ? old : undefined),
  })
