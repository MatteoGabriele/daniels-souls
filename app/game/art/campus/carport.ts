import { drawText, fillRect } from '#engine/pixel'
import { CARPORT, FLOOR } from './layout'
import { drawScooter } from './scooter'

type Ctx = CanvasRenderingContext2D

const STEEL = { body: '#8a92a2', light: '#c0c8d4', dark: '#4a5060' }
const DOCK = { left: 1476, width: 37, top: FLOOR - 27 }
const PARKED_SCOOTERS = [1477, 1495]
export const CHARGER = { x: CARPORT.right - 6, y: FLOOR - 17 }

export function drawCarport(ctx: Ctx): void {
  const { left, right, roof } = CARPORT

  const posts = [left + 3, right - 6]

  for (const x of posts) {
    fillRect(ctx, STEEL.body, x, roof + 6, 2, FLOOR - roof - 6)
    fillRect(ctx, STEEL.light, x, roof + 6, 1, FLOOR - roof - 6)
    fillRect(ctx, STEEL.dark, x - 1, FLOOR - 2, 4, 2)
  }

  for (let i = 0; i < 6; i++) {
    fillRect(ctx, STEEL.dark, left + 5 + i, roof + 12 - i, 1, 1)
    fillRect(ctx, STEEL.dark, right - 7 - i, roof + 12 - i, 1, 1)
  }

  fillRect(ctx, '#24407c', left, roof, right - left, 3)
  fillRect(ctx, '#a8c0f0', left, roof, right - left, 1)

  for (let x = left + 7; x < right; x += 8) {
    fillRect(ctx, '#a8b4cc', x, roof, 1, 3)
  }

  fillRect(ctx, STEEL.body, left, roof + 3, right - left, 3)
  fillRect(ctx, STEEL.dark, left, roof + 5, right - left, 1)
  drawDock(ctx)
  drawCharger(ctx)

  for (const x of PARKED_SCOOTERS) {
    drawScooter(ctx, x, FLOOR)
  }
}

function drawDock(ctx: Ctx): void {
  const { left, width, top } = DOCK

  fillRect(ctx, '#28304a', left, top, width, FLOOR - top)
  fillRect(ctx, '#3a4464', left, top + 9, width, 1)
  fillRect(ctx, '#0d1117', left, top, width, 9)
  drawText(ctx, 'SCOOTERS', left + 3, top + 2, '#ffd23a')
}

function drawCharger(ctx: Ctx): void {
  const { x, y } = CHARGER

  fillRect(ctx, '#e8ecf0', x - 1, y, 6, FLOOR - y)
  fillRect(ctx, STEEL.dark, x + 4, y, 1, FLOOR - y)
  fillRect(ctx, '#10141c', x, y + 2, 4, 4)

  for (let i = 0; i < 6; i++) {
    fillRect(
      ctx,
      '#14161c',
      x - 2 - i,
      FLOOR - 7 + Math.round(Math.sin((i / 6) * Math.PI) * 4),
      1,
      1,
    )
  }
}
