import { daysBetween, scoredVisit, visitKind } from '../../api/rules'
import type { FieldOverview } from '../../api/types'
import type { Text } from './text'

// 2026-12-15 11:10 in local time, with Latin digits, so a spreadsheet reads it as a date in both languages.
const stampFormat = new Intl.DateTimeFormat('sv-SE', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' })
const stamp = (t: string) => stampFormat.format(new Date(t))

type Cell = string | number
function cell(v: Cell) {
  if (typeof v === 'number') return String(v)
  // A spreadsheet runs text that starts with these signs as a formula, so make it plain text.
  const safe = /^[=+\-@\t\r]/.test(v) ? `'${v}` : v
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

/** One line for each visit. A patch without visits still gets one line, so no patch is lost. */
export function fieldCsv({ field, patches }: FieldOverview, t: Text, sample: boolean) {
  const c = t.columns
  const rows: Cell[][] = [[c.field, c.patchId, c.patch, c.row, c.marker, c.treated, c.visitId, c.visited, c.day, c.found, c.result, c.scored]]
  for (const p of patches) {
    const start = [field.name, p.id, t.name(p.label), p.row, p.marker, stamp(p.treatedAt)]
    const scored = scoredVisit(p)
    const visits = [...p.visits].sort((a, b) => Date.parse(a.time) - Date.parse(b.time))
    if (!visits.length) rows.push([...start, '', '', '', '', '', ''])
    for (const v of visits) rows.push([...start, v.id, stamp(v.time), daysBetween(p.treatedAt, v.time), v.matched ? t.yes : t.no, v.matched ? t.visit[visitKind(v)] : '', v === scored ? t.yes : t.no])
  }
  // Sample records must stay marked after they leave the site.
  if (sample) rows.forEach((r, i) => r.push(i ? t.sample : c.note))
  return rows.map(r => r.map(cell).join(',')).join('\r\n') + '\r\n'
}

export function saveCsv(name: string, csv: string) {
  // The mark at the start tells Excel the file is UTF-8. Without it Arabic text is broken.
  const url = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}
