import { expect, test } from 'vitest'
import type { FieldOverview, Patch, Visit } from '../../api/types'
import { fieldCsv } from './csv'
import { ar, en } from './text'

const visit = (id: string, day: string, matched: boolean, outcome: Visit['outcome']): Visit => ({ id, time: `2026-12-${day}T09:00:00Z`, matched, outcome })
const patch = (id: string, ...visits: Visit[]): Patch => ({ id, label: 'Patch 01', row: 3, along: 0, marker: 'B', treatedAt: '2026-12-01T09:00:00Z', visits })
const data = (name: string, ...patches: Patch[]): FieldOverview => ({ field: { id: 'F01', name, crop: null, areaFeddan: 1, rows: 11 }, patches, sessions: [], conflicts: [] })
const lines = (csv: string) => csv.trimEnd().split('\r\n')

test('an unmatched visit is in the file, without a result and not scored', () => {
  expect(lines(fieldCsv(data('North', patch('P01', visit('V01', '15', false, 'clear'))), en, false))[1]).toMatch(/,V01,2026-12-15 \d\d:00,14,No,,No$/)
})

test('only the visit used in the totals is marked as scored', () => {
  const l = lines(fieldCsv(data('North', patch('P01', visit('V03', '20', true, 'visible'), visit('V01', '10', true, 'clear'))), en, false))
  expect(l[1]).toMatch(/,V01,.*,Yes,No shoots visible,No$/)
  expect(l[2]).toMatch(/,V03,.*,Yes,Shoots visible again,Yes$/)
  expect(lines(fieldCsv(data('North', patch('P01', visit('V01', '15', true, 'unsure'))), en, false))[1]).toMatch(/,Could not tell,No$/)
})

test('a patch without visits keeps its line, and every line has the same columns', () => {
  const l = lines(fieldCsv(data('North', patch('P01'), patch('P02', visit('V01', '15', true, 'clear'))), en, true))
  expect(l).toHaveLength(3)
  expect(l.map(x => x.split(',').length)).toEqual([13, 13, 13])
  expect(l[1].endsWith(',Sample data')).toBe(true)
})

test('names cannot break the columns or run as a formula', () => {
  expect(lines(fieldCsv(data('Plot "A", north', patch('P01')), en, false))[1].startsWith('"Plot ""A"", north",P01')).toBe(true)
  expect(lines(fieldCsv(data('=1+1', patch('P01')), en, false))[1].startsWith("'=1+1,P01")).toBe(true)
})

test('the Arabic file keeps Latin digits for numbers and dates', () => {
  expect(lines(fieldCsv(data('North', patch('P01', visit('V01', '15', true, 'clear'))), ar, false))[1]).toMatch(/,3,B,2026-12-01 \d\d:00,V01,2026-12-15 \d\d:00,14,أيوه,/)
})
