import { ROWS, TILE } from '../constants'
import { CLIFF_COL } from '../level'
import { drawText, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export const DC_FRONT = { left: 3196, top: 30 }

const FLOOR = (ROWS - 2) * TILE
const RIGHT = CLIFF_COL * TILE
const WALL = { body: '#6a7080', seam: '#565c6a', light: '#8a92a4', dark: '#30343e' }
const SIGN = { y: 98, height: 11 }

export function drawDataCenterFront(ctx: Ctx): void {
  const { left, top } = DC_FRONT
  const width = RIGHT - left
  fillRect(ctx, WALL.body, left, top, width, FLOOR - top)
  for (let y = top + 16; y < FLOOR - 34; y += 16) fillRect(ctx, WALL.seam, left, y, width, 1)
  fillRect(ctx, WALL.light, left, top, 1, FLOOR - top)
  fillRect(ctx, WALL.dark, left - 2, top - 4, width + 2, 4)
  fillRect(ctx, WALL.light, left - 2, top - 4, width + 2, 1)
  for (let y = top + 6; y < top + 42; y += 4) fillRect(ctx, WALL.dark, left + 12, y, width - 22, 2)
  fillRect(ctx, '#0d1117', left + 2, SIGN.y, width - 4, SIGN.height)
  drawText(ctx, 'DATA CENTER', left + 4, SIGN.y + 3, '#7ae8ff')
  fillRect(ctx, WALL.dark, left, FLOOR - 3, width, 3)
}
