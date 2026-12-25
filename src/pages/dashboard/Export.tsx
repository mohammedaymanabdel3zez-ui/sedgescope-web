import { useFieldOverview, usingSampleData } from '../../api/client'
import { fieldCsv, saveCsv } from './csv'
import { LoadError } from './Field'
import { useFieldId } from './currentField'
import { useText } from './lang'

export default function Export() {
  const t = useText()
  const fieldId = useFieldId()
  const { data, isError, refetch } = useFieldOverview(fieldId)
  if (isError && !data) return <LoadError title={t.fieldError} retry={() => void refetch()} />
  if (!data) return <main className="single" aria-busy="true" aria-label={t.loading}><div className="sk h" /><div className="sk line" /><div className="sk line" /></main>
  if (!data.patches.length) return <main className="message"><h1>{t.nothingToExport}</h1><p>{t.noPatches}</p></main>

  const visits = data.patches.flatMap(p => p.visits)
  const save = () => {
    const day = new Intl.DateTimeFormat('sv-SE').format(new Date())
    saveCsv(`sedgescope-${data.field.id}-${usingSampleData ? 'sample-data-' : ''}${day}.csv`, fieldCsv(data, t, usingSampleData))
  }
  return (
    <main className="single">
      <h1>{t.export}</h1>
      <p className="sub">{t.exportText}</p>
      <dl className="stats three">
        <div><dd>{t.num(data.patches.length)}</dd><dt>{t.patches}</dt></div>
        <div><dd>{t.num(visits.length)}</dd><dt>{t.visits}</dt></div>
        <div><dd>{t.num(visits.filter(v => !v.matched).length)}</dd><dt>{t.unmatchedVisits}</dt></div>
      </dl>
      <p className="sub">{t.exportNote}</p>
      {usingSampleData && <p className="sub">{t.exportSample}</p>}
      <div className="acts"><button className="btn" onClick={save}><span>{t.download}</span></button></div>
    </main>
  )
}
