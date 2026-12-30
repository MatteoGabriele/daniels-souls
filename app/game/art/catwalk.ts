import { addGlow, fillRect } from '#engine/pixel'
import { COLS, LATE_COLS, ROWS, TILE } from '../constants'
import { areaAt, SEWER, tileAt } from '../level'
import { CEILING_Y } from './headquarters'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

const isCatwalk = (col: number, row: number) => tileAt(col, row) === '~'
const LAMP_SPACING = 4

export function drawCatwalk(ctx: Ctx, col: number, row: number): void {
  const x = col * TILE
  const y = row * TILE

  fillRect(ctx, '#d8dce4', x, y, TILE, 1)
  fillRect(ctx, '#8a909e', x, y + 1, TILE, 2)

  for (let k = 1; k < TILE; k += 3) {
    fillRect(ctx, '#2a2e38', x + k, y + 1, 1, 2)
  }

  fillRect(ctx, '#5a606c', x, y + 3, TILE, 1)

  for (const [side, edge] of [
    [-1, x],
    [1, x + TILE - 2],
  ] as const) {
    if (isCatwalk(col + side, row)) {
      continue
    }

    fillRect(ctx, '#ffc84a', edge, y, 2, 3)
    drawHanger(ctx, edge, y)
  }
}

function drawHanger(ctx: Ctx, x: number, y: number): void {
  let top = y

  const col = Math.floor(x / TILE)
  const isEmptyAbove = (edge: number) => tileAt(col, Math.floor((edge - 1) / TILE)) === '.'

  while (top > 0 && isEmptyAbove(top)) {
    top -= TILE
  }

  const ceiling = areaAt(x) === 'office' ? CEILING_Y : 0

  const firstLine = Math.max(ceiling, top)

  for (let line = firstLine; line < y; line += 4) {
    fillRect(ctx, '#4a505c', x, line, 1, 3)
  }
}

const lampPhase = (col: number) => {
  const localCol = col < SEWER.left ? col : col - LATE_COLS

  return localCol % LAMP_SPACING
}

function findLamps(): Point[] {
  const lamps: Point[] = []

  for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
      if (isCatwalk(col, row) && lampPhase(col) === 1) {
        lamps.push({ x: col * TILE + 8, y: row * TILE + 4 })
      }
    }
  }

  return lamps
}

export const CATWALK_LAMPS = findLamps()

export function drawCatwalkLamps(ctx: Ctx, viewX: number): void {
  for (const lamp of CATWALK_LAMPS) {
    if (lamp.x < viewX - 20 || lamp.x > viewX + viewport.width + 20) {
      continue
    }

    fillRect(ctx, '#ffe0a0', lamp.x - 1, lamp.y, 2, 1)
    addGlow(ctx, 'rgba(255,200,110,.3)', lamp.x, lamp.y, 10, 0.7)
  }
}
