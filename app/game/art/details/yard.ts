import { fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../../constants'
import { BACK_DOOR_X, YARD_LEFT } from '../../level'
import { drawMoths } from './moths'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const METER = { x: 56, y: 118 }
const MUSHROOMS = [143, 146, 187, 206]

export function drawYardDetails(ctx: Ctx): void {
  ctx.save()
  ctx.translate(YARD_LEFT, 0)
  fillRect(ctx, '#4a463e', 92, 60, 2, FLOOR - 60)

  const clampRows = [78, 108, 138]

  for (const y of clampRows) {
    fillRect(ctx, '#8a8274', 91, y, 4, 1)
  }

  fillRect(ctx, '#9aa0a8', METER.x, METER.y, 9, 12)
  fillRect(ctx, '#20242a', METER.x + 2, METER.y + 2, 5, 4)
  fillRect(ctx, '#4a463e', METER.x + 4, 60, 1, METER.y - 60)
  fillRect(ctx, '#8a6a4a', BACK_DOOR_X - YARD_LEFT - 9, FLOOR - 1, 18, 1)

  for (const x of MUSHROOMS) {
    fillRect(ctx, '#e8dcc8', x, FLOOR - 2, 1, 2)
    fillRect(ctx, '#d84a3a', x - 1, FLOOR - 3, 3, 1)
  }

  for (const [x, y] of [
    [147, 150],
    [195, 150],
  ] as const) {
    fillRect(ctx, '#2e2e36', x, y, 6, 1)
    fillRect(ctx, '#2e2e36', x + 1, y + 2, 4, 1)
  }

  ctx.restore()
}

export function drawYardLife(ctx: Ctx, clock: number): void {
  drawMoths(ctx, BACK_DOOR_X, FLOOR - 34, clock)

  const lampColor = Math.floor(clock * 3) % 5 ? '#3a1414' : '#ff4a3a'

  fillRect(ctx, lampColor, YARD_LEFT + METER.x + 4, METER.y + 8, 1, 1)
}
