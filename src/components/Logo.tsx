export default function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className={light ? 'logo light' : 'logo'}>
      <svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
        <path d="M5 14V5h10M33 5h10v9M43 34v9H33M15 43H5v-9" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M23.5 36C14 33 10 26 10.6 18.5C19 19.7 23 25.5 23.5 36Z M25 32C23.6 20 28 12.5 38 10.2C37.5 20 34 26.5 27 31L24.3 36.4Q23 36.5 23.3 35.2Z" fill="currentColor" />
      </svg>
      SedgeScope
    </span>
  )
}
