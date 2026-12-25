import { Link, Navigate } from 'react-router-dom'
import { useFields } from '../../api/client'
import Logo from '../../components/Logo'
import { LoadError } from './Field'
import { fieldPath } from './currentField'
import { useText } from './lang'
import './dashboard.css'

/** /dashboard has no field in the address yet, so it opens the first one. */
export default function FirstField() {
  const t = useText()
  const { data, isError, refetch } = useFields()
  if (data?.length) return <Navigate replace to={fieldPath(data[0].id)} />
  return (
    <div className="board" lang={t.lang} dir={t.dir}>
      <header className="bar"><Link to="/" aria-label={t.home}><Logo light /></Link></header>
      {data ? <main className="message"><h1>{t.noFields}</h1><p>{t.noFieldsText}</p></main>
        : isError ? <LoadError title={t.fieldsError} retry={() => void refetch()} />
        : <main className="split" aria-busy="true" aria-label={t.loading}><div className="map sk" /><div className="panel"><div className="sk h" /><div className="sk card" /></div></main>}
    </div>
  )
}
