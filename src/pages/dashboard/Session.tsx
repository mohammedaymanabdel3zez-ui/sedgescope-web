import { Link, useParams } from 'react-router-dom'
import { useSession } from '../../api/client'
import { byTime, sessionTotals } from '../../api/rules'
import type { EventVersion, SessionEvent } from '../../api/types'
import Icon from '../../components/Icon'
import { LoadError, Row } from './Field'
import { fieldPath, useFieldId } from './currentField'
import { useText } from './lang'

function Version({ source, v }: { source: string; v: EventVersion }) {
  const t = useText()
  return <div><dt>{source}</dt><dd><strong>{t.state(v.state)}</strong>{v.reason && <span>{t.reason(v.reason)}</span>}<span>{t.list([t.date(v.time), t.time(v.time)])}</span></dd></div>
}

function Event({ e }: { e: SessionEvent }) {
  const t = useText()
  const base = fieldPath(useFieldId())
  // Both versions are shown as they are. Choosing one is not done on the web.
  if (e.conflict) return (
    <li className="rec warn two">
      <i><Icon name="alert" /></i>
      <span><b>{t.twoVersions(e.id)}</b>{t.disagree}</span>
      {e.patch && <Link className="back" to={`${base}/patches/${e.patch.id}`}>{t.name(e.patch.label)}</Link>}
      <dl className="versions"><Version source={t.phone} v={e.conflict.phone} /><Version source={t.cart} v={e.conflict.cart} /></dl>
    </li>
  )
  const v = e.record
  const title = t.eventTitle(e.id, v.state)
  const text = t.list([e.patch && t.name(e.patch.label), v.reason && t.reason(v.reason), t.time(v.time)])
  const icon = v.state === 'completed' ? 'check' : v.state === 'skipped' ? 'chevron' : 'alert'
  if (e.patch) return <Row icon={icon} to={`${base}/patches/${e.patch.id}`} title={title} text={text} />
  return <li className="rec"><i><Icon name={icon} /></i><span><b>{title}</b>{text}</span></li>
}

export default function Session() {
  const t = useText()
  const { id = '' } = useParams()
  const fieldId = useFieldId()
  const { data, isError, refetch } = useSession(id)
  if (isError && !data) return <LoadError title={t.sessionError} retry={() => void refetch()} />
  if (data === undefined) return <main className="single" aria-busy="true" aria-label={t.loading}><div className="sk h" />{[1, 2, 3].map(i => <div key={i} className="sk line" />)}</main>
  // A session of another field must not appear under this field's name.
  if (!data || data.fieldId !== fieldId) return <main className="message"><h1>{t.noSession}</h1><p>{t.noSessionText}</p><Link className="btn outline" to={`${fieldPath(fieldId)}/sessions`}>{t.backToSessions}</Link></main>

  const { session, events } = data
  const counts = sessionTotals(events)
  const totals = t.totals(counts)
  return (
    <main className="single">
      <Link className="back" to={`${fieldPath(fieldId)}/sessions`}>{t.backToSessions}</Link>
      <h1>{t.session(session.id)}</h1>
      <p className="sub">{t.list([t.date(session.startedAt), t.name(session.cart)])}</p>
      <h2>{t.decisions}</h2>
      {totals && <p className="sub">{totals}</p>}
      {counts.held > 0 && <p className="sub">{t.held(counts.held)}</p>}
      {events.length
        ? <ol className="recs">{byTime(events).map(e => <Event key={e.id} e={e} />)}</ol>
        : <p className="sub">{t.noDecisions}</p>}
      <p className="sub">{t.disclaimer}</p>
    </main>
  )
}
