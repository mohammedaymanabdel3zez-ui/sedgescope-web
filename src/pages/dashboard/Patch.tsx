import { Link, useParams } from 'react-router-dom'
import { useFieldOverview } from '../../api/client'
import { daysBetween, patchStatus, visitKind } from '../../api/rules'
import Icon from '../../components/Icon'
import { LoadError } from './Field'
import { fieldPath, useFieldId } from './currentField'
import { useText } from './lang'


export default function Patch() {
  const t = useText()
  const { id } = useParams()
  const fieldId = useFieldId()
  const { data, isError, refetch } = useFieldOverview(fieldId)
  if (isError && !data) return <LoadError title={t.fieldError} retry={() => void refetch()} />
  if (!data) return <main className="single" aria-busy="true" aria-label={t.loading}><div className="sk h" /><div className="sk line" /><div className="sk line" /></main>

  const p = data.patches.find(x => x.id === id)
  if (!p) return <main className="message"><h1>{t.noPatch}</h1><p>{t.noPatchText}</p><Link className="btn outline" to={fieldPath(fieldId)}>{t.backToField}</Link></main>

  const visits = [...p.visits].sort((a, b) => Date.parse(a.time) - Date.parse(b.time))
  return (
    <main className="single">
      <Link className="back" to={fieldPath(fieldId)}>{t.backToField}</Link>
      <h1>{t.list([t.name(p.label), t.status[patchStatus(p)]])}</h1>
      <p className="sub">{t.rowMarker(p.row, p.marker)}</p>
      <h2>{t.history}</h2>
      <ol className="recs">
        <li className="rec"><i><Icon name="clock" /></i><span><b>{t.treated}</b>{t.date(p.treatedAt)}</span></li>
        {visits.map(v => <li key={v.id} className={v.matched && v.outcome === 'visible' ? 'rec warn' : 'rec'}><i><Icon name={!v.matched ? 'pin' : v.outcome === 'visible' ? 'leaf' : 'check'} /></i><span><b>{t.visit[visitKind(v)]}</b>{t.list([t.day(daysBetween(p.treatedAt, v.time)), t.date(v.time)])}</span></li>)}
      </ol>
      {!visits.length && <p className="sub">{t.noVisit}</p>}
      <p className="sub">{t.disclaimer}</p>
    </main>
  )
}
