import { Link, useSearchParams } from 'react-router-dom'
import { useSessions } from '../../api/client'
import { LoadError, Row } from './Field'
import { fieldPath, useFieldId } from './currentField'
import { useText } from './lang'

export default function Sessions() {
  const t = useText()
  const [params] = useSearchParams()
  const page = Math.max(1, Math.floor(Number(params.get('page'))) || 1)
  const fieldId = useFieldId()
  const { data, isError, isPlaceholderData, refetch } = useSessions(fieldId, page)
  if (isError && !data) return <LoadError title={t.sessionsError} retry={() => void refetch()} />
  if (!data) return <main className="single" aria-busy="true" aria-label={t.loading}><div className="sk h" />{[1, 2, 3].map(i => <div key={i} className="sk line" />)}</main>

  if (!data.items.length) return page > 1
    ? <main className="message"><h1>{t.noSessionsPage}</h1><Link className="btn outline" to={`${fieldPath(fieldId)}/sessions`}>{t.newestSessions}</Link></main>
    : <main className="message"><h1>{t.noSessions}</h1><p>{t.noSessionsText}</p></main>

  return (
    <main className="single" aria-busy={isPlaceholderData}>
      <h1>{t.sessions}</h1>
      <p className="sub">{t.sessionsSub}</p>
      <ul className="recs">
        {data.items.map(x => <Row key={x.id} icon="clock" to={x.id} title={t.session(x.id)} text={t.list([t.date(x.startedAt), t.name(x.cart), t.decisionCount(x.decisions)])} />)}
      </ul>
      {(page > 1 || data.hasMore) && !isPlaceholderData && (
        <nav className="acts" aria-label={t.pages}>
          {page > 1 && <Link className="btn outline" to={`?page=${page - 1}`}>{t.newer}</Link>}
          {data.hasMore && <Link className="btn outline" to={`?page=${page + 1}`}>{t.older}</Link>}
        </nav>
      )}
    </main>
  )
}
