import { useEffect } from 'react'

/** Names the browser tab, so open tabs and the history are easy to tell apart. */
export function usePageTitle(...parts: (string | null | undefined | false)[]) {
  const title = [...parts, 'SedgeScope'].filter(Boolean).join(' | ')
  useEffect(() => { document.title = title }, [title])
}
