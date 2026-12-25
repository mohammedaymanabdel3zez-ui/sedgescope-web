import { Outlet, ScrollRestoration } from 'react-router-dom'

/** New pages open at the top, and Back returns to the same place. */
export default function Root() {
  return <><Outlet /><ScrollRestoration /></>
}
