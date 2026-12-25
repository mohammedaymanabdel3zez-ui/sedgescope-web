import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useFieldOverview } from '../../api/client'
import { daysBetween, lastMatched, patchStatus, summary } from '../../api/rules'
import Icon, { type IconName } from '../../components/Icon'
import { useFieldId } from './currentField'
import { useText } from './lang'
import RowMap from './RowMap'

export function Row({ to, icon, title, text, warn }: { to: string; icon: IconName; title: string; text: ReactNode; warn?: boolean }) {
  return (
    <li><Link className={warn ? 'rec warn' : 'rec'} to={to}><i><Icon name={icon} /></i><span><b>{title}</b>{text}</span><Icon name="chevron" size={20} /></Link></li>
  )
}

export function LoadError({ retry, title }: { retry: () => void; title: string }) {
  const t = useText()
  return (
    <main className="message" role="alert">
      <h1>{title}</h1>
      <p>{t.loadHint}</p>
      <button className="btn outline" onClick={retry}>{t.retry}</button>
    </main>
  )
}

export default function Field() {
  const t = useText()
  const fieldId = useFieldId()
  const { data, isError, refetch } = useFieldOverview(fieldId)
  if (isError && !data) return <LoadError title={t.fieldError} retry={() => void refetch()} />
  if (!data) return (
    <main className="split" aria-busy="true" aria-label={t.loading}>
      <div className="map sk" />
      <div className="panel"><div className="sk h" /><div className="sk card" />{[1, 2, 3, 4].map(i => <div key={i} className="sk line" />)}</div>
    </main>
  )

  const { field, patches, sessions, conflicts } = data
  const s = summary(patches)
  const regrown = patches.filter(p => patchStatus(p) === 'regrown')
  const unmatched = patches.filter(p => patchStatus(p) === 'unmatched')
  const first = regrown[0] ?? patches[0]

  return (
    <main className="split">
      <RowMap field={field} patches={patches} />
      <section className="panel">
        <h1>{t.heading(patches.length, s.scored, s.regrown)}</h1>
        <p className="sub">{patches.length ? t.scoredSoFar(s.scored) : t.noPatches}</p>
        <dl className="stats">
          <div><dd>{t.pad(s.scored)}</dd><dt>{t.scoredPatches}</dt></div>
          <div><dd>{s.longest === null ? t.none : t.num(s.longest)}</dd><dt>{s.longest === null ? t.days : t.daysAtVisit}</dt></div>
        </dl>
        <ul className="recs">
          {regrown.map(p => <Row key={p.id} warn icon="leaf" to={`patches/${p.id}`} title={t.regrownRow(t.name(p.label))} text={t.regrownText(p.row, p.marker, daysBetween(p.treatedAt, lastMatched(p)!.time))} />)}
          {unmatched.map(p => <Row key={p.id} icon="pin" to={`patches/${p.id}`} title={t.unmatchedRow(t.name(p.label))} text={t.unmatchedText} />)}
          {sessions.map(x => <Row key={x.id} icon="clock" to={`sessions/${x.id}`} title={t.session(x.id)} text={t.decisionsFrom(x.decisions, t.name(x.cart))} />)}
          {conflicts.map(c => <Row key={c.eventId} warn icon="alert" to={`sessions/${c.sessionId}`} title={t.conflictRow(c.eventId)} text={t.disagree} />)}
        </ul>
        <div className="acts">
          {first && <Link className="btn" to={`patches/${first.id}`}><span>{t.openPatch(t.name(first.label))}</span><Icon name="chevron" size={20} /></Link>}
          <Link className="btn outline" to="export">{t.export}</Link>
        </div>
      </section>
    </main>
  )
}
