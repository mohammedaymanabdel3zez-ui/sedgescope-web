import { usePageTitle } from '../components/usePageTitle'

/** Shown when a page cannot be drawn, for example when its file did not download. */
export default function Crash() {
  usePageTitle('Something went wrong')
  return (
    <main className="message" role="alert">
      <h1>This page did not open</h1>
      <p>Check that you are online, then load it again.</p>
      <p lang="ar" dir="rtl">الصفحة ما فتحتش. اتأكد إن فيه نت وجرّب تاني.</p>
      <button className="btn outline" onClick={() => location.reload()}>Load again</button>
      <a className="back" href={import.meta.env.BASE_URL}>Go to the home page</a>
    </main>
  )
}
