import { Link, useSearchParams } from 'react-router-dom'
import { useFieldOverview, useVisits } from '../../api/client'
import { daysBetween, visitKind } from '../../api/rules'
import { LoadError, Row } from './Field'
import { fieldPath, useFieldId } from './currentField'
import { useText } from './lang'

const query = (patch: string, page: number) => `?${new URLSearchParams({ ...(patch && { patch }), ...(page > 1 && { page: String(page) }) })}`

export default function Visits() {
  const t = useText()
  const [params, setParams] = useSearchParams()
  const patch = params.get('patch') ?? ''
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1)
  const fieldId = useFieldId()
  const { data, isError, isPlaceholderData, refetch } = useVisits(fieldId, page, patch)
  const patches = useFieldOverview(fieldId).data?.patches ?? []
  if (isError && !data) return <LoadError title={t.visitsError} retry={() => void refetch()} />

  const label = patches.find(p => p.id === patch)?.label ?? patch
  if (data && !data.items.length && !patch && page === 1) return <main className="message"><h1>{t.noVisits}</h1><p>{t.noVisitsText}</p></main>

  return (
    <main className="single" aria-busy={!data || isPlaceholderData}>
      <h1>{t.visits}</h1>
      <p className="sub">{t.visitsSub}</p>
      <label className="filter">{t.patch}
        <select value={patch} onChange={e => setParams(e.target.value ? { patch: e.target.value } : {})}>
          <option value="">{t.allPatches}</option>
          {patches.map(p => <option key={p.id} value={p.id}>{t.name(p.label)}</option>)}
          {patch && !patches.some(p => p.id === patch) && <option value={patch}>{patch}</option>}
        </select>
      </label>
      {!data && [1, 2, 3].map(i => <div key={i} className="sk line" />)}
      {data && !data.items.length && (page > 1
        ? <p className="sub">{t.noVisitsPage} <Link className="back" to={query(patch, 1)}>{t.newestVisits}</Link></p>
        : <p className="sub">{t.noVisitsFor(t.name(label))}</p>)}
      {data && data.items.length > 0 && (
        <ul className="recs">
          {data.items.map(v => (
            <Row key={v.id} warn={v.matched && v.outcome === 'visible'} icon={!v.matched ? 'pin' : v.outcome === 'visible' ? 'leaf' : v.outcome === 'clear' ? 'check' : 'alert'}
              to={`${fieldPath(fieldId)}/patches/${v.patch.id}`} title={t.visitTitle(t.name(v.patch.label), visitKind(v))} text={t.list([t.day(daysBetween(v.patch.treatedAt, v.time)), t.date(v.time)])} />
          ))}
        </ul>
      )}
      {data && !isPlaceholderData && data.items.length > 0 && (page > 1 || data.hasMore) && (
        <nav className="acts" aria-label={t.pages}>
          {page > 1 && <Link className="btn outline" to={query(patch, page - 1)}>{t.newer}</Link>}
          {data.hasMore && <Link className="btn outline" to={query(patch, page + 1)}>{t.older}</Link>}
        </nav>
      )}
    </main>
  )
}
