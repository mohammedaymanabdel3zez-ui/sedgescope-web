import { Link } from 'react-router-dom'
import { usePageTitle } from '../components/usePageTitle'

export default function NotFound() {
  usePageTitle('Page not found')
  return (
    <main className="message">
      <h1>This page does not exist</h1>
      <p>The address may be mistyped, or the page was moved.</p>
      <p lang="ar" dir="rtl">الصفحة دي مش موجودة.</p>
      <Link className="btn outline" to="/">Go to the home page</Link>
    </main>
  )
}
