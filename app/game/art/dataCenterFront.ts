import { drawPanels, drawStreaks } from '#engine/materials'
import { drawText, fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { BAY_TOP_ROW, CLIFF_COL, DATA_CENTER_WALL_COL } from '../level'

type Ctx = CanvasRenderingContext2D

export const DC_FRONT = { left: CLIFF_COL * TILE - 52, top: 30 }

export const BAY = {
  left: DC_FRONT.left + 6,
  right: (DATA_CENTER_WALL_COL + 1) * TILE,
  top: BAY_TOP_ROW * TILE,
}

const FLOOR = (ROWS - 2) * TILE
const RIGHT = CLIFF_COL * TILE
const WALL = { body: '#6a7080', light: '#8a92a4', dark: '#30343e' }
const SIGN = { y: 98, height: 11 }

export function drawDataCenterFront(ctx: Ctx): void {
  const { left, top } = DC_FRONT
  const width = RIGHT - left

  drawPanels(
    ctx,
    { left, top, width, height: FLOOR - top },
    { color: WALL.body, width: 26, height: 22, seed: 8 },
  )

  drawStreaks(ctx, { left, top: top + 2, width, height: 60 }, 8, 60)
  fillRect(ctx, WALL.light, left, top, 1, FLOOR - top)
  fillRect(ctx, WALL.dark, left - 2, top - 4, width + 2, 4)
  fillRect(ctx, WALL.light, left - 2, top - 4, width + 2, 1)

  for (let y = top + 6; y < top + 42; y += 4) {
    fillRect(ctx, WALL.dark, left + 12, y, width - 22, 2)
  }

  fillRect(ctx, '#0d1117', left + 2, SIGN.y, width - 4, SIGN.height)
  drawText(ctx, 'DATA CENTER', left + 4, SIGN.y + 3, '#7ae8ff')
  fillRect(ctx, WALL.dark, left, FLOOR - 3, width, 3)
  drawBay(ctx)
}

function drawBay(ctx: Ctx): void {
  const { left, right, top } = BAY
  const width = right - left

  fillRect(ctx, '#0a0c12', left, top, width, FLOOR - top)

  for (let x = left + 8; x < right; x += 8) {
    fillRect(ctx, '#141822', x, top, 1, FLOOR - top)
  }

  fillRect(ctx, WALL.light, left - 2, top - 2, width + 2, 2)
  fillRect(ctx, WALL.light, left - 2, top, 2, FLOOR - top)

  for (let x = left; x < right; x += 8) {
    fillRect(ctx, '#b8961e', x, FLOOR - 2, 4, 2)
  }
}
