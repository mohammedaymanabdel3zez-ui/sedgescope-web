import { Link } from 'react-router-dom'
import type { Field, Patch } from '../../api/types'
import { patchStatus, type PatchStatus } from '../../api/rules'
import { useText } from './lang'

const colour: Record<PatchStatus, string> = { regrown: 'var(--red)', unmatched: '#9a5f0c', unsure: '#9a5f0c', clear: 'var(--green)', waiting: 'var(--forest)' }

// The plot is drawn as a sketch with four corners. Rows are spread evenly between its left and right sides.
const at = (a: number, b: number, t: number) => a + (b - a) * t
function rowLine(row: number, rows: number) {
  const t = rows > 1 ? (row - 1) / (rows - 1) : 0.5
  return { x1: at(66.5, 259.5, t), y1: at(101.4, 64.6, t), x2: at(114.4, 305.6, t), y2: at(267.3, 228.7, t) }
}

// Places inside the plot for its name. The first one that no patch covers is used.
const nameSpots = [[213, 165], [200, 118], [226, 215], [150, 185], [240, 95]]

export default function RowMap({ field, patches }: { field: Field; patches: Patch[] }) {
  const t = useText()
  const marked = new Set(patches.map(p => p.row))
  const pins = patches.map(p => {
    const l = rowLine(p.row, field.rows)
    return { p, x: at(l.x1, l.x2, p.along), y: at(l.y1, l.y2, p.along) }
  })
  const half = field.name.length * 4 + 16 // about half the name's width, plus a pin
  const [nameX, nameY] = nameSpots.find(([sx, sy]) => pins.every(({ x, y }) => Math.abs(x - sx) > half || Math.abs(y + 5 - sy) > 24)) ?? nameSpots[0]
  return (
    <section className="map" aria-label={t.mapOf(field.name)}>
      <svg viewBox="0 0 350 330" preserveAspectRatio="xMidYMid slice">
        <rect x="-200" y="-200" width="750" height="730" fill="#B4D2AD" />
        <g stroke="#C9E0C1" strokeWidth="12">{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${-432 + i * 48} -200l264 748`} />)}</g>
        <path d="M-200 129L560 -27M-46 -66L160 558" stroke="#FFF7E4" strokeWidth="11" fill="none" />
        <path d="M50 92L270 50L322 238L104 282Z" fill="#2C7F5B" stroke="#fff" strokeWidth="4" />
        <g strokeLinecap="round">
          {Array.from({ length: field.rows }, (_, i) => i + 1).map(r => <line key={r} {...rowLine(r, field.rows)} stroke={marked.has(r) ? '#C5F56A' : '#69A873'} strokeWidth={Math.min(marked.has(r) ? 10 : 8, 110 / field.rows)} />)}
        </g>
        <text x={nameX} y={nameY} textAnchor="middle" fontSize="14.500" fontWeight="600" fill="#fff" stroke="#2C7F5B" strokeWidth="4" paintOrder="stroke">{field.name}</text>
        {pins.map(({ p, x, y }, i) => (
          <Link key={p.id} to={`patches/${p.id}`} aria-label={t.onMap(t.name(p.label), p.row, patchStatus(p))}>
            <circle cx={x} cy={y} r="13" fill={colour[patchStatus(p)]} stroke="#fff" strokeWidth="2.500" />
            <text x={x} y={y + 4.7} textAnchor="middle" fontSize="13.500" fontWeight="600" fill="#fff" aria-hidden="true">{t.num(i + 1)}</text>
          </Link>
        ))}
      </svg>
      <p className="map-label">{t.mapLabel}</p>
    </section>
  )
}
