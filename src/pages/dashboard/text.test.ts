import { expect, test } from 'vitest'
import { ar, en } from './text'

test('Arabic counts use the right form', () => {
  expect([1, 2, 3, 10, 11, 14].map(ar.day)).toEqual(['بعد يوم واحد', 'بعد يومين', 'بعد ٣ أيام', 'بعد ١٠ أيام', 'بعد ١١ يوم', 'بعد ١٤ يوم'])
  expect(ar.feddan(3.5)).toBe('٣٫٥ فدان')
})

test('server labels are translated only when they are known', () => {
  expect(ar.name('Patch 01')).toBe('العلامة ١')
  expect(ar.name('Cart 01')).toBe('العربية ١')
  expect(ar.name('By the canal')).toBe('By the canal')
})

test('English wording', () => {
  expect(en.heading(3, 1, 1)).toBe('One patch grew back')
  expect(en.scoredSoFar(1)).toBe('One matched visit so far. Too few to call it a trend.')
  expect(en.reason('cropClose')).toBe('The crop is too close')
})
