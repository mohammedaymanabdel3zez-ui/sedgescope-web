const paths = {
  chevron: 'm9 18 6-6-6-6',
  leaf: 'M11 20A7 7 0 0 1 9.8 6.1C15.500 5 17 4.480 19 2c1 2 2 4.180 2 8 0 5.500-4.780 10-10 10ZM2 21c0-3 1.850-5.360 5.080-6',
  pin: 'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM12 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z',
  clock: 'M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20ZM12 6v6l4 2',
  alert: 'M7.900 2h8.200L22 7.900v8.200L16.100 22H7.900L2 16.100V7.900L7.900 2ZM12 8v4M12 16h.01',
  check: 'M20 6 9 17l-5-5',
}
export type IconName = keyof typeof paths
export default function Icon({ name, size = 22 }: { name: IconName; size?: number }) {
  return (
    <svg className={name === 'chevron' ? 'chevron' : undefined} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  )
}
