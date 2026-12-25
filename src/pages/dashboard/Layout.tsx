import { Suspense } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useFieldOverview, useFields, usingSampleData } from '../../api/client'
import Logo from '../../components/Logo'
import { usePageTitle } from '../../components/usePageTitle'
import { fieldPath, useFieldId } from './currentField'
import { switchLang, useText } from './lang'
import './dashboard.css'

const tabs = [['.', 'field'], ['sessions', 'sessions'], ['visits', 'visits'], ['export', 'export']] as const

export default function Layout() {
  const t = useText()
  const fieldId = useFieldId()
  const overview = useFieldOverview(fieldId).data
  const fields = useFields().data ?? []
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const field = overview?.field

  const [, , , , section, id] = pathname.split('/')
  const patch = section === 'patches' && overview?.patches.find(p => p.id === id)
  const page = patch ? t.name(patch.label) : section === 'sessions' && id ? t.session(id) : t[tabs.find(([to]) => to === section)?.[1] ?? 'field']
  usePageTitle(page, field?.name)

  // Stay on the same tab. One patch or one session belongs to the old field, so those go back to their list.
  const choose = (id: string) => {
    navigate(fieldPath(id) + (tabs.some(([to]) => to === section) ? `/${section}` : ''))
  }
  const canChoose = fields.length > 1 && fields.some(f => f.id === fieldId)

  return (
    <div className="board" lang={t.lang} dir={t.dir}>
      <header className="bar">
        <Link to="/" aria-label={t.home}><Logo light /></Link>
        <nav aria-label={t.dashboard}>{tabs.map(([to, key]) => <NavLink key={to} to={to} end={to === '.'}>{t[key]}</NavLink>)}</nav>
        <div className="about">
          {canChoose && (
            <select aria-label={t.chooseField} value={fieldId} onChange={e => choose(e.target.value)}>
              {fields.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}
            </select>
          )}
          <p>{field && t.list([!canChoose && field.name, field.crop && t.crop(field.crop), t.feddan(field.areaFeddan)])}</p>
          {usingSampleData && <span className="sample">{t.sample}</span>}
          {t.lang === 'en'
            ? <button className="lang" lang="ar" dir="rtl" onClick={switchLang}>عربي</button>
            : <button className="lang" lang="en" dir="ltr" onClick={switchLang}>English</button>}
        </div>
      </header>
      {overview === null
        ? <main className="message"><h1>{t.noField}</h1><p>{t.noFieldText}</p><Link className="btn outline" to="/dashboard">{t.firstField}</Link></main>
        : <Suspense fallback={null}><Outlet /></Suspense>}
    </div>
  )
}
