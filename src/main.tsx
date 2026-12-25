import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import '@fontsource-variable/dm-sans'
import '@fontsource-variable/noto-sans-arabic'
import './styles/base.css'
import Home from './pages/home/Home'
import NotFound from './pages/NotFound'
import Crash from './pages/Crash'
import Root from './pages/Root'

// The dashboard is a separate download, so visitors to the website do not pay for it.
const FirstField = lazy(() => import('./pages/dashboard/FirstField'))
const Layout = lazy(() => import('./pages/dashboard/Layout'))
const Field = lazy(() => import('./pages/dashboard/Field'))
const Patch = lazy(() => import('./pages/dashboard/Patch'))
const Sessions = lazy(() => import('./pages/dashboard/Sessions'))
const Session = lazy(() => import('./pages/dashboard/Session'))
const Visits = lazy(() => import('./pages/dashboard/Visits'))
const Export = lazy(() => import('./pages/dashboard/Export'))

// One shared cache: two components asking for the same data cause one request.
const client = new QueryClient({ defaultOptions: { queries: { staleTime: 60_000, retry: 1 } } })

const router = createBrowserRouter([
  {
    element: <Root />,
    errorElement: <Crash />,
    children: [
      { path: '/', element: <Home /> },
      { path: '/dashboard', element: <Suspense fallback={null}><FirstField /></Suspense> },
      {
        path: '/dashboard/fields/:fieldId',
        element: <Suspense fallback={null}><Layout /></Suspense>,
        children: [
          { index: true, element: <Field /> },
          { path: 'patches/:id', element: <Patch /> },
          { path: 'sessions', element: <Sessions /> },
          { path: 'sessions/:id', element: <Session /> },
          { path: 'visits', element: <Visits /> },
          { path: 'export', element: <Export /> },
        ],
      },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: import.meta.env.BASE_URL })

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={client}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
)
