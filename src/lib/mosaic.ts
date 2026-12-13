export type MosaicInput = {
  id: number | string
  nombre: string
  horas: number
  isLead?: boolean
}

export type MosaicTile<T extends MosaicInput = MosaicInput> = T & {
  startHour: number
  colStart: number
  colSpan: number
  rowStart: number
  rowSpan: number
  isNarrow: boolean
}

/**
 * Candidate `(width, height)` factor pairs for an `n`-hour subject on a 10-column grid,
 * preferring compact proportions (`5×2` for 10h, `3×2` for 6h, `2×2` for 4h) before `n×1` strips.
 */
function factorShapes(n: number, maxRows: number): [number, number][] {
  const shapes: [number, number][] = []
  for (let r = Math.min(maxRows, n); r >= 1; r--) {
    if (n % r === 0) {
      const c = n / r
      if (c >= 1 && c <= 10) shapes.push([c, r])
    }
  }
  // Prefer compact blocks (r > 1 and c >= r) first, then horizontal strips, then vertical 1×2 narrow tiles
  return shapes.sort(([c1, r1], [c2, r2]) => {
    const score = (c: number, r: number) =>
      c === 1 && r > 1 ? 3 : r > 1 && c >= r ? 0 : r === 1 ? 1 : 2
    return score(c1, r1) - score(c2, r2)
  })
}

/**
 * Deterministically packs a course's weekly subjects into Carlos Escobero's `10 × 3` (30h) mosaic grid.
 * Falls back gracefully to proportional row packing if a legacy LOGSE table does not sum to 30h.
 */
export function packCourseMosaic<T extends MosaicInput>(items: T[]): MosaicTile<T>[] {
  const valid = items.map((it) => ({
    ...it,
    horas: Math.max(1, Math.round(it.horas || 2)),
  }))
  if (!valid.length) return []

  // Sort lead / larger modules first when not already ordered for clean top-left anchoring
  const total = valid.reduce((acc, m) => acc + m.horas, 0)
  const COLS = 10
  const targetRows = Math.max(3, Math.ceil(total / COLS))

  if (total === COLS * targetRows && valid.length <= 14) {
    const grid = Array.from({ length: targetRows }, () => new Array<boolean>(COLS).fill(false))
    const placements: { colStart: number; colSpan: number; rowStart: number; rowSpan: number }[] =
      new Array(valid.length)
    const used = new Array<boolean>(valid.length).fill(false)

    // Pre-compute candidate shapes per item
    const shapesByIdx = valid.map((m) => factorShapes(m.horas, targetRows))

    const canPlace = (r0: number, c0: number, w: number, h: number) => {
      if (c0 + w > COLS || r0 + h > targetRows) return false
      for (let r = r0; r < r0 + h; r++) {
        for (let c = c0; c < c0 + w; c++) {
          if (grid[r][c]) return false
        }
      }
      return true
    }

    const mark = (r0: number, c0: number, w: number, h: number, val: boolean) => {
      for (let r = r0; r < r0 + h; r++) {
        for (let c = c0; c < c0 + w; c++) grid[r][c] = val
      }
    }

    let steps = 0
    const MAX_STEPS = 8000

    function solve(placedCount: number): boolean {
      if (placedCount === valid.length) return true
      if (++steps > MAX_STEPS) return false

      // Find first empty cell (top-to-bottom, left-to-right)
      let r0 = -1
      let c0 = -1
      outer: for (let r = 0; r < targetRows; r++) {
        for (let c = 0; c < COLS; c++) {
          if (!grid[r][c]) {
            r0 = r
            c0 = c
            break outer
          }
        }
      }
      if (r0 === -1) return true

      for (let i = 0; i < valid.length; i++) {
        if (used[i]) continue
        for (const [w, h] of shapesByIdx[i]) {
          if (canPlace(r0, c0, w, h)) {
            used[i] = true
            mark(r0, c0, w, h, true)
            placements[i] = { colStart: c0 + 1, colSpan: w, rowStart: r0 + 1, rowSpan: h }
            if (solve(placedCount + 1)) return true
            mark(r0, c0, w, h, false)
            used[i] = false
          }
        }
      }
      return false
    }

    if (solve(0)) {
      let s = 0
      return valid.map((item, idx) => {
        const p = placements[idx]
        const tile: MosaicTile<T> = {
          ...item,
          startHour: s,
          colStart: p.colStart,
          colSpan: p.colSpan,
          rowStart: p.rowStart,
          rowSpan: p.rowSpan,
          isNarrow: p.colSpan === 1,
        }
        s += item.horas
        return tile
      })
    }
  }

  // Fallback linear 10-column row packer (never overlaps, fills rows cleanly)
  const out: MosaicTile<T>[] = []
  let col = 1
  let row = 1
  let s = 0

  for (let i = 0; i < valid.length; i++) {
    const item = valid[i]
    const remainingInRow = COLS - col + 1
    let span = Math.min(COLS, Math.max(1, item.horas))
    if (span > remainingInRow) {
      col = 1
      row += 1
    }
    const isLast = i === valid.length - 1
    if (isLast && COLS - col + 1 <= span + 2) {
      span = COLS - col + 1
    } else {
      span = Math.min(span, COLS - col + 1)
    }

    out.push({
      ...item,
      startHour: s,
      colStart: col,
      colSpan: span,
      rowStart: row,
      rowSpan: 1,
      isNarrow: span === 1,
    })
    s += item.horas
    col += span
    if (col > COLS) {
      col = 1
      row += 1
    }
  }

  return out
}
