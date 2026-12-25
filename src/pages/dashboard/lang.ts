import { useSyncExternalStore } from 'react'
import { ar, en, type Text } from './text'

const KEY = 'dashboard-lang'
const listeners = new Set<() => void>()

function saved(): Text {
  try { return localStorage.getItem(KEY) === 'ar' ? ar : en } catch { return en } // storage can be blocked
}
let current = saved()

export function switchLang() {
  current = current === en ? ar : en
  try { localStorage.setItem(KEY, current.lang) } catch { /* the choice lasts until the page closes */ }
  listeners.forEach(f => f())
}
const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f) } }

/** Every word on the dashboard, in the chosen language. */
export const useText = () => useSyncExternalStore(subscribe, () => current)
