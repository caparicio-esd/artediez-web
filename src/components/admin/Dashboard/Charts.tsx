'use client'

import Link from 'next/link'
import { useId, useMemo, useState } from 'react'
import './charts.scss'

export type BlogSlice = {
  id: number | string
  slug: string
  label: string
  color: string
  darkColor: string
  count: number
  /** Counts aligned to `years` array */
  byYear: number[]
  /** 12 counts for Jan (0) .. Dec (11) */
  byMonth: number[]
}

export type EditorialChartData = {
  total: number
  years: number[]
  byYear: number[]
  byMonth: number[]
  blogs: BlogSlice[]
}

type Mode = 'years' | 'months'

const MONTH_SHORT = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic']
const MONTH_LONG = [
  'Enero',
  'Febrero',
  'Marzo',
  'Abril',
  'Mayo',
  'Junio',
  'Julio',
  'Agosto',
  'Septiembre',
  'Octubre',
  'Noviembre',
  'Diciembre',
]

const fmtNum = (n: number) => new Intl.NumberFormat('es-ES').format(n)
const fmtPct = (part: number, total: number) =>
  total ? `${((part / total) * 100).toFixed(1).replace('.', ',')}%` : '0%'

type Point = { x: number; y: number }

/**
 * Monotone cubic interpolation (Fritsch–Carlson) so the area curve stays silky smooth
 * without ever overshooting below zero between flat or sharp points.
 */
function monotoneSpline(pts: Point[]): string {
  const n = pts.length
  if (n === 0) return ''
  if (n === 1) return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`
  if (n === 2) {
    return `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)} L ${pts[1].x.toFixed(2)} ${pts[1].y.toFixed(2)}`
  }

  const dx: number[] = []
  const dy: number[] = []
  const m: number[] = []
  for (let i = 0; i < n - 1; i++) {
    dx.push(pts[i + 1].x - pts[i].x)
    dy.push(pts[i + 1].y - pts[i].y)
    m.push(dx[i] !== 0 ? dy[i] / dx[i] : 0)
  }

  const t: number[] = new Array(n).fill(0)
  t[0] = m[0]
  t[n - 1] = m[n - 2]
  for (let i = 1; i < n - 1; i++) {
    if (m[i - 1] * m[i] <= 0) {
      t[i] = 0
    } else {
      const w1 = dx[i - 1] + 2 * dx[i]
      const w2 = 2 * dx[i - 1] + dx[i]
      t[i] = (w1 + w2) / (w1 / m[i - 1] + w2 / m[i])
    }
  }

  // Clamp tangents to preserve monotonicity
  for (let i = 0; i < n - 1; i++) {
    if (m[i] === 0) {
      t[i] = 0
      t[i + 1] = 0
    } else {
      const a = t[i] / m[i]
      const b = t[i + 1] / m[i]
      const s = a * a + b * b
      if (s > 9) {
        const k = 3 / Math.sqrt(s)
        t[i] = k * a * m[i]
        t[i + 1] = k * b * m[i]
      }
    }
  }

  let d = `M ${pts[0].x.toFixed(2)} ${pts[0].y.toFixed(2)}`
  for (let i = 0; i < n - 1; i++) {
    const step = dx[i] / 3
    const c1x = pts[i].x + step
    const c1y = pts[i].y + t[i] * step
    const c2x = pts[i + 1].x - step
    const c2y = pts[i + 1].y - t[i + 1] * step
    d += ` C ${c1x.toFixed(2)} ${c1y.toFixed(2)}, ${c2x.toFixed(2)} ${c2y.toFixed(2)}, ${pts[i + 1].x.toFixed(2)} ${pts[i + 1].y.toFixed(2)}`
  }
  return d
}

/** Rounds an upper chart bound up to a clean grid interval (multiples of 5, 10, 20, 25…). */
function niceMax(raw: number): number {
  if (raw <= 4) return 4
  const mag = 10 ** Math.floor(Math.log10(raw))
  const norm = raw / mag
  const step = norm <= 1.2 ? 1.2 : norm <= 1.6 ? 1.6 : norm <= 2 ? 2 : norm <= 2.5 ? 2.5 : norm <= 3 ? 3 : norm <= 4 ? 4 : norm <= 5 ? 5 : norm <= 6 ? 6 : norm <= 8 ? 8 : 10
  return Math.ceil((step * mag) / 4) * 4
}

/** Polar to Cartesian helper for SVG donut arcs (0° = 12 o'clock, clockwise). */
function polar(cx: number, cy: number, r: number, deg: number): Point {
  const rad = ((deg - 90) * Math.PI) / 180
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) }
}

function arcPath(cx: number, cy: number, r: number, startDeg: number, endDeg: number): string {
  const sweep = Math.max(0.5, endDeg - startDeg)
  if (sweep >= 359.5) {
    const mid = polar(cx, cy, r, startDeg + 180)
    const start = polar(cx, cy, r, startDeg)
    return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 1 1 ${mid.x.toFixed(2)} ${mid.y.toFixed(2)} A ${r} ${r} 0 1 1 ${start.x.toFixed(2)} ${start.y.toFixed(2)}`
  }
  const start = polar(cx, cy, r, startDeg)
  const end = polar(cx, cy, r, startDeg + sweep)
  const large = sweep > 180 ? 1 : 0
  return `M ${start.x.toFixed(2)} ${start.y.toFixed(2)} A ${r} ${r} 0 ${large} 1 ${end.x.toFixed(2)} ${end.y.toFixed(2)}`
}

/* ------------------------------------------------------------------ chart constants */

const W = 620
const H = 224
const PAD = { top: 18, right: 16, bottom: 28, left: 34 }
const INNER_W = W - PAD.left - PAD.right
const INNER_H = H - PAD.top - PAD.bottom

const DONUT_SIZE = 186
const DONUT_C = DONUT_SIZE / 2
const DONUT_R = 68

/* ------------------------------------------------------------------ component */

export function EditorialCharts({
  data,
  adminRoute,
}: {
  data: EditorialChartData
  adminRoute: string
}) {
  const uid = useId().replace(/:/g, '')
  const [mode, setMode] = useState<Mode>('years')
  const [selectedBlogId, setSelectedBlogId] = useState<string | null>(null)
  const [hoveredBlogId, setHoveredBlogId] = useState<string | null>(null)
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null)

  const selectedBlog = useMemo(
    () => (selectedBlogId ? data.blogs.find((b) => String(b.id) === selectedBlogId) ?? null : null),
    [data.blogs, selectedBlogId],
  )

  const focusedBlog = useMemo(() => {
    const id = hoveredBlogId ?? selectedBlogId
    return id ? data.blogs.find((b) => String(b.id) === id) ?? null : null
  }, [data.blogs, hoveredBlogId, selectedBlogId])

  const values = useMemo(() => {
    if (selectedBlog) return mode === 'years' ? selectedBlog.byYear : selectedBlog.byMonth
    return mode === 'years' ? data.byYear : data.byMonth
  }, [data.byMonth, data.byYear, mode, selectedBlog])

  const labels = useMemo(
    () => (mode === 'years' ? data.years.map(String) : MONTH_SHORT),
    [data.years, mode],
  )

  const seriesTotal = useMemo(() => values.reduce((a, b) => a + b, 0), [values])
  const rawMax = useMemo(() => Math.max(0, ...values), [values])
  const yMax = useMemo(() => niceMax(rawMax), [rawMax])
  const yTicks = useMemo(() => [0, yMax * 0.25, yMax * 0.5, yMax * 0.75, yMax], [yMax])

  const avg = useMemo(() => (values.length ? seriesTotal / values.length : 0), [seriesTotal, values.length])
  const peakIdx = useMemo(() => {
    let idx = 0
    for (let i = 1; i < values.length; i++) if (values[i] > values[idx]) idx = i
    return idx
  }, [values])

  // Year-over-year delta (last year vs penultimate year)
  const yoy = useMemo(() => {
    if (mode !== 'years' || values.length < 2) return null
    const curr = values[values.length - 1]
    const prev = values[values.length - 2]
    if (prev === 0) return curr > 0 ? { diff: curr, pct: null as number | null } : null
    return { diff: curr - prev, pct: Math.round(((curr - prev) / prev) * 100) }
  }, [mode, values])

  // Spline geometry (years mode)
  const points = useMemo<Point[]>(() => {
    const n = values.length
    if (n === 0) return []
    return values.map((v, i) => ({
      x: PAD.left + (n === 1 ? INNER_W / 2 : (i / (n - 1)) * INNER_W),
      y: PAD.top + INNER_H - (v / yMax) * INNER_H,
    }))
  }, [values, yMax])

  const linePath = useMemo(() => monotoneSpline(points), [points])
  const areaPath = useMemo(() => {
    if (points.length === 0) return ''
    const base = (PAD.top + INNER_H).toFixed(2)
    return `${linePath} L ${points[points.length - 1].x.toFixed(2)} ${base} L ${points[0].x.toFixed(2)} ${base} Z`
  }, [linePath, points])

  const avgY = PAD.top + INNER_H - (avg / yMax) * INNER_H

  // Top blogs for the hovered point (shown inside the floating tooltip when viewing all blogs)
  const hoveredBreakdown = useMemo(() => {
    if (hoveredIdx === null || selectedBlog) return []
    return data.blogs
      .map((b) => ({
        id: b.id,
        label: b.label,
        color: b.color,
        darkColor: b.darkColor,
        n: mode === 'years' ? (b.byYear[hoveredIdx] ?? 0) : (b.byMonth[hoveredIdx] ?? 0),
      }))
      .filter((x) => x.n > 0)
      .sort((a, b) => b.n - a.n)
      .slice(0, 3)
  }, [data.blogs, hoveredIdx, mode, selectedBlog])

  // Donut arcs
  const slices = useMemo(() => {
    const visible = data.blogs.filter((b) => b.count > 0)
    const sum = visible.reduce((a, b) => a + b.count, 0)
    if (!sum) return []
    const gap = visible.length > 1 ? 2.4 : 0
    let cursor = 0
    return visible.map((b) => {
      const span = (b.count / sum) * 360
      const start = cursor + gap / 2
      const end = cursor + Math.max(gap + 1, span) - gap / 2
      cursor += span
      return {
        ...b,
        start,
        end,
        share: (b.count / sum) * 100,
        d: arcPath(DONUT_C, DONUT_C, DONUT_R, start, end),
      }
    })
  }, [data.blogs])

  // Tooltip coordinates (% of SVG viewBox): placed beside the point/bar so it never covers the card header or KPI strip
  const tooltip = useMemo(() => {
    if (hoveredIdx === null || hoveredIdx >= values.length) return null
    const val = values[hoveredIdx]
    const prevVal = mode === 'years' && hoveredIdx > 0 ? values[hoveredIdx - 1] : null
    const deltaPct =
      prevVal !== null && prevVal > 0 ? Math.round(((val - prevVal) / prevVal) * 100) : null
    const title = mode === 'years' ? `Año ${data.years[hoveredIdx]}` : MONTH_LONG[hoveredIdx]
    const cx =
      mode === 'years'
        ? (points[hoveredIdx]?.x ?? PAD.left)
        : PAD.left + ((hoveredIdx + 0.5) / values.length) * INNER_W
    const cy = PAD.top + INNER_H - (val / yMax) * INNER_H
    const leftPct = (cx / W) * 100
    const rawTopPct = (cy / H) * 100
    const topPct = Math.min(48, Math.max(4, rawTopPct - 8))
    const side: 'right' | 'left' = leftPct > 56 ? 'left' : 'right'
    return { val, deltaPct, title, leftPct, topPct, side }
  }, [data.years, hoveredIdx, mode, points, values, yMax])

  const seriesStyle = selectedBlog
    ? ({
        ['--series' as string]: selectedBlog.color,
        ['--series-dark' as string]: selectedBlog.darkColor,
      } as React.CSSProperties)
    : undefined

  const toggleBlog = (id: number | string) => {
    const key = String(id)
    setSelectedBlogId((prev) => (prev === key ? null : key))
    setHoveredIdx(null)
  }

  // Keep ticks evenly spaced: up to 16 years fit cleanly across the SVG width
  const labelStep = mode === 'years' && labels.length > 16 ? 2 : 1

  return (
    <section className="adz-charts" aria-label="Analítica editorial">
      {/* ---------------- LEFT: TIMELINE / SEASONALITY ---------------- */}
      <article className="adz-panel adz-chart-card adz-chart-card--main" style={seriesStyle}>
        <header className="adz-panel__head adz-chart-head">
          <div className="adz-chart-head__title">
            <h2>
              <span className="adz-ico adz-ico--trending" aria-hidden />
              Evolución editorial
            </h2>
            {selectedBlog && (
              <button
                type="button"
                className="adz-filter-chip"
                onClick={() => setSelectedBlogId(null)}
                title="Quitar filtro de blog"
              >
                <span className="adz-filter-chip__dot" aria-hidden />
                {selectedBlog.label}
                <span className="adz-filter-chip__x" aria-hidden>
                  ×
                </span>
              </button>
            )}
          </div>
          <div className="adz-seg" role="tablist" aria-label="Vista temporal">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'years'}
              className="adz-seg__btn"
              onClick={() => {
                setMode('years')
                setHoveredIdx(null)
              }}
            >
              Histórico
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'months'}
              className="adz-seg__btn"
              onClick={() => {
                setMode('months')
                setHoveredIdx(null)
              }}
            >
              Por mes
            </button>
          </div>
        </header>

        <div className="adz-chart-body">
          {/* Compact executive summary strip */}
          <div className="adz-kpis">
            <div className="adz-kpi">
              <span className="adz-kpi__value">{fmtNum(seriesTotal)}</span>
              <span className="adz-kpi__label">
                {selectedBlog
                  ? `en ${selectedBlog.label}`
                  : `${data.years[0]}–${data.years[data.years.length - 1]}`}
              </span>
            </div>
            <div className="adz-kpis__meta">
              <span>
                Máximo{' '}
                <strong>
                  {fmtNum(values[peakIdx] ?? 0)} ({labels[peakIdx]})
                </strong>
              </span>
              <span>
                Media <strong>{Math.round(avg)}/{mode === 'years' ? 'año' : 'mes'}</strong>
              </span>
              {yoy !== null && (
                <span
                  className={`adz-delta${yoy.diff > 0 ? ' adz-delta--up' : yoy.diff < 0 ? ' adz-delta--down' : ''}`}
                >
                  {data.years[data.years.length - 1]}: {fmtNum(values[values.length - 1])}
                  {yoy.pct !== null && (
                    <> ({yoy.pct > 0 ? `+${yoy.pct}` : yoy.pct}%)</>
                  )}
                </span>
              )}
            </div>
          </div>

          {/* Interactive SVG plot */}
          <div className="adz-plot" onMouseLeave={() => setHoveredIdx(null)}>
            <svg
              viewBox={`0 0 ${W} ${H}`}
              className="adz-plot__svg"
              role="img"
              aria-label={
                mode === 'years'
                  ? `Publicaciones por año de ${data.years[0]} a ${data.years[data.years.length - 1]}`
                  : 'Distribución mensual de publicaciones de enero a diciembre'
              }
            >
              <defs>
                <linearGradient id={`area-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--adz-series-color)" stopOpacity="0.3" />
                  <stop offset="65%" stopColor="var(--adz-series-color)" stopOpacity="0.06" />
                  <stop offset="100%" stopColor="var(--adz-series-color)" stopOpacity="0" />
                </linearGradient>
                <linearGradient id={`bar-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--adz-series-color)" stopOpacity="0.95" />
                  <stop offset="100%" stopColor="var(--adz-series-color)" stopOpacity="0.48" />
                </linearGradient>
                <linearGradient id={`bar-dim-${uid}`} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--adz-series-color)" stopOpacity="0.52" />
                  <stop offset="100%" stopColor="var(--adz-series-color)" stopOpacity="0.2" />
                </linearGradient>
                <filter id={`glow-${uid}`} x="-10%" y="-25%" width="120%" height="150%">
                  <feGaussianBlur stdDeviation="3.5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Horizontal gridlines + Y labels */}
              {yTicks.map((t, i) => {
                const y = PAD.top + INNER_H - (t / yMax) * INNER_H
                const isBase = i === 0
                return (
                  <g key={t}>
                    <line
                      x1={PAD.left}
                      x2={W - PAD.right}
                      y1={y}
                      y2={y}
                      className={isBase ? 'adz-gridline adz-gridline--base' : 'adz-gridline'}
                    />
                    <text x={PAD.left - 8} y={y + 3.5} textAnchor="end" className="adz-axis-label">
                      {Math.round(t)}
                    </text>
                  </g>
                )
              })}

              {/* Subtle dashed average reference line */}
              {avg > 0 && (
                <g className="adz-avg">
                  <line x1={PAD.left} x2={W - PAD.right} y1={avgY} y2={avgY} />
                </g>
              )}

              {mode === 'years' ? (
                <g key={`years-${selectedBlogId ?? 'all'}`}>
                  {/* Translucent gradient area */}
                  <path d={areaPath} fill={`url(#area-${uid})`} className="adz-area-fill" />

                  {/* Luminous stroke (soft glow only visible in dark mode via CSS) */}
                  <path
                    d={linePath}
                    fill="none"
                    stroke="var(--adz-series-color)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    filter={`url(#glow-${uid})`}
                    className="adz-line-glow"
                  />
                  <path
                    d={linePath}
                    fill="none"
                    stroke="var(--adz-series-color)"
                    strokeWidth="2.35"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    pathLength={1}
                    className="adz-line-stroke"
                  />

                  {/* Subtle resting dots for peak and latest year */}
                  {hoveredIdx === null && points[peakIdx] && values[peakIdx] > 0 && (
                    <circle
                      cx={points[peakIdx].x}
                      cy={points[peakIdx].y}
                      r="3.2"
                      className="adz-dot-marker adz-dot-marker--peak"
                    />
                  )}
                  {hoveredIdx === null && points.length > 0 && (
                    <circle
                      cx={points[points.length - 1].x}
                      cy={points[points.length - 1].y}
                      r="3.6"
                      className="adz-dot-marker adz-dot-marker--last"
                    />
                  )}

                  {/* Vertical crosshair + active halo dot */}
                  {hoveredIdx !== null && points[hoveredIdx] && (
                    <g className="adz-crosshair">
                      <line
                        x1={points[hoveredIdx].x}
                        x2={points[hoveredIdx].x}
                        y1={PAD.top}
                        y2={PAD.top + INNER_H}
                      />
                      <circle
                        cx={points[hoveredIdx].x}
                        cy={points[hoveredIdx].y}
                        r="9.5"
                        className="adz-crosshair__halo"
                      />
                      <circle
                        cx={points[hoveredIdx].x}
                        cy={points[hoveredIdx].y}
                        r="4.2"
                        className="adz-crosshair__core"
                      />
                    </g>
                  )}

                  {/* Invisible generous vertical hover bands for effortless interaction */}
                  {points.map((pt, i) => {
                    const prevX = i === 0 ? PAD.left : (points[i - 1].x + pt.x) / 2
                    const nextX =
                      i === points.length - 1 ? W - PAD.right : (pt.x + points[i + 1].x) / 2
                    return (
                      <rect
                        key={labels[i]}
                        x={prevX}
                        y={PAD.top - 8}
                        width={Math.max(12, nextX - prevX)}
                        height={INNER_H + 30}
                        fill="transparent"
                        className="adz-hit"
                        onMouseEnter={() => setHoveredIdx(i)}
                        onFocus={() => setHoveredIdx(i)}
                        tabIndex={0}
                        aria-label={`${labels[i]}: ${values[i]} publicaciones`}
                      />
                    )
                  })}
                </g>
              ) : (
                <g key={`months-${selectedBlogId ?? 'all'}`}>
                  {values.map((v, i) => {
                    const slot = INNER_W / values.length
                    const barW = Math.min(30, slot * 0.62)
                    const x = PAD.left + i * slot + (slot - barW) / 2
                    const h = v > 0 ? Math.max(4, (v / yMax) * INNER_H) : 0
                    const y = PAD.top + INNER_H - h
                    const isActive = hoveredIdx === i
                    const isPeak = hoveredIdx === null && i === peakIdx && v > 0
                    const isDimmed = hoveredIdx !== null && hoveredIdx !== i
                    return (
                      <g
                        key={labels[i]}
                        className={`adz-bar-col${isActive ? ' is-active' : ''}`}
                        onMouseEnter={() => setHoveredIdx(i)}
                        onFocus={() => setHoveredIdx(i)}
                        tabIndex={0}
                        aria-label={`${MONTH_LONG[i]}: ${v} publicaciones`}
                      >
                        <rect
                          x={PAD.left + i * slot}
                          y={PAD.top - 6}
                          width={slot}
                          height={INNER_H + 28}
                          rx="4"
                          className="adz-bar-col__track"
                        />
                        {h > 0 && (
                          <rect
                            x={x}
                            y={y}
                            width={barW}
                            height={h}
                            rx="4"
                            fill={
                              isActive || isPeak
                                ? `url(#bar-${uid})`
                                : isDimmed
                                  ? `url(#bar-dim-${uid})`
                                  : `url(#bar-${uid})`
                            }
                            style={{
                              opacity: isDimmed ? 0.55 : isActive || isPeak ? 1 : 0.84,
                              animationDelay: `${i * 18}ms`,
                            }}
                            className="adz-bar-col__rect"
                          />
                        )}
                      </g>
                    )
                  })}
                </g>
              )}

              {/* X-axis tick labels */}
              {labels.map((lbl, i) => {
                const isLast = i === labels.length - 1
                const show =
                  mode === 'months' ||
                  i % labelStep === 0 ||
                  isLast ||
                  hoveredIdx === i
                if (!show) return null
                // Avoid label collision when penultimate + last sit adjacent
                if (
                  mode === 'years' &&
                  labelStep === 2 &&
                  i === labels.length - 2 &&
                  hoveredIdx !== i
                ) {
                  return null
                }
                const x =
                  mode === 'years'
                    ? (points[i]?.x ?? PAD.left)
                    : PAD.left + ((i + 0.5) / labels.length) * INNER_W
                const active = hoveredIdx === i
                const oddHidden = mode === 'years' && i % 2 === 1 && !isLast && !active
                return (
                  <text
                    key={lbl}
                    x={x}
                    y={H - 7}
                    textAnchor="middle"
                    className={`adz-axis-label adz-axis-label--x${active ? ' is-active' : ''}${oddHidden ? ' adz-axis-label--compact-hide' : ''}`}
                  >
                    {lbl}
                  </text>
                )
              })}
            </svg>

            {/* Floating dynamic tooltip (stays inside the plot beside the active point/bar) */}
            {tooltip && (
              <div
                className={`adz-tooltip adz-tooltip--${tooltip.side}`}
                style={{
                  left: `${tooltip.leftPct}%`,
                  top: `${tooltip.topPct}%`,
                }}
                role="status"
              >
                <div className="adz-tooltip__head">
                  <span>{tooltip.title}</span>
                  {tooltip.deltaPct !== null && (
                    <span
                      className={`adz-tooltip__delta${tooltip.deltaPct > 0 ? ' is-up' : tooltip.deltaPct < 0 ? ' is-down' : ''}`}
                    >
                      {tooltip.deltaPct > 0 ? `+${tooltip.deltaPct}` : tooltip.deltaPct}%
                    </span>
                  )}
                </div>
                <div className="adz-tooltip__val">
                  <strong>{fmtNum(tooltip.val)}</strong>
                  <span>{tooltip.val === 1 ? 'publicación' : 'publicaciones'}</span>
                </div>
                {hoveredBreakdown.length > 0 && (
                  <ul className="adz-tooltip__list">
                    {hoveredBreakdown.map((b) => (
                      <li
                        key={b.id}
                        style={{
                          ['--sw' as string]: b.color,
                          ['--sw-dark' as string]: b.darkColor,
                        }}
                      >
                        <span className="adz-tooltip__dot" aria-hidden />
                        <span className="adz-tooltip__name">{b.label}</span>
                        <span className="adz-tooltip__n">{b.n}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>
        </div>
      </article>

      {/* ---------------- RIGHT: INTERACTIVE BLOG DONUT ---------------- */}
      <article className="adz-panel adz-chart-card adz-chart-card--side">
        <header className="adz-panel__head">
          <h2>
            <span className="adz-ico adz-ico--pie" aria-hidden />
            Publicaciones por blog
          </h2>
          {selectedBlog ? (
            <Link href={`${adminRoute}/collections/posts?where[blog][equals]=${selectedBlog.id}`}>
              Ver blog →
            </Link>
          ) : (
            <span className="adz-panel__hint">Pulsa para filtrar</span>
          )}
        </header>

        <div className="adz-donut-layout">
          <div className="adz-donut">
            <svg
              viewBox={`0 0 ${DONUT_SIZE} ${DONUT_SIZE}`}
              className="adz-donut__svg"
              role="img"
              aria-label={`Distribución de ${data.total} publicaciones en ${slices.length} blogs`}
            >
              {/* Quiet backing track */}
              <circle
                cx={DONUT_C}
                cy={DONUT_C}
                r={DONUT_R}
                fill="none"
                strokeWidth="19"
                className="adz-donut__track"
              />
              {slices.map((s) => {
                const key = String(s.id)
                const isFocused = focusedBlog && String(focusedBlog.id) === key
                const isSelected = selectedBlogId === key
                const isDimmed = Boolean(focusedBlog) && !isFocused
                return (
                  <path
                    key={s.id}
                    d={s.d}
                    fill="none"
                    strokeLinecap="butt"
                    className={`adz-donut__slice${isFocused ? ' is-active' : ''}${isSelected ? ' is-selected' : ''}${isDimmed ? ' is-dimmed' : ''}`}
                    style={{
                      ['--sw' as string]: s.color,
                      ['--sw-dark' as string]: s.darkColor,
                    }}
                    onMouseEnter={() => setHoveredBlogId(key)}
                    onMouseLeave={() => setHoveredBlogId(null)}
                    onClick={() => toggleBlog(s.id)}
                    aria-label={`${s.label}: ${fmtNum(s.count)} (${fmtPct(s.count, data.total)})`}
                  />
                )
              })}
            </svg>

            <div className="adz-donut__center" aria-live="polite">
              <span className="adz-donut__num">
                {fmtNum(focusedBlog ? focusedBlog.count : data.total)}
              </span>
              <span className="adz-donut__sub">
                {focusedBlog ? fmtPct(focusedBlog.count, data.total) : 'noticias'}
              </span>
              <span
                className={`adz-donut__tag${focusedBlog ? ' is-active' : ''}`}
                style={
                  focusedBlog
                    ? ({
                        ['--sw' as string]: focusedBlog.color,
                        ['--sw-dark' as string]: focusedBlog.darkColor,
                      } as React.CSSProperties)
                    : undefined
                }
              >
                {focusedBlog ? focusedBlog.label : `${slices.length} blogs`}
              </span>
            </div>
          </div>

          <ul className="adz-legend" onMouseLeave={() => setHoveredBlogId(null)}>
            {slices.map((s) => {
              const key = String(s.id)
              const isFocused = focusedBlog && String(focusedBlog.id) === key
              const isSelected = selectedBlogId === key
              const isDimmed = Boolean(focusedBlog) && !isFocused
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    className={`adz-legend__row${isSelected ? ' is-selected' : ''}${isFocused ? ' is-active' : ''}${isDimmed ? ' is-dimmed' : ''}`}
                    style={{
                      ['--sw' as string]: s.color,
                      ['--sw-dark' as string]: s.darkColor,
                    }}
                    onMouseEnter={() => setHoveredBlogId(key)}
                    onFocus={() => setHoveredBlogId(key)}
                    onBlur={() => setHoveredBlogId(null)}
                    onClick={() => toggleBlog(s.id)}
                    aria-pressed={isSelected}
                  >
                    <span className="adz-legend__swatch" aria-hidden />
                    <span className="adz-legend__label">{s.label}</span>
                    <span className="adz-legend__pct">{Math.round(s.share)}%</span>
                    <span className="adz-legend__count">{fmtNum(s.count)}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      </article>
    </section>
  )
}
