import { drawPlanks } from '#engine/materials'
import { drawText, fillRect } from '#engine/pixel'
import { FLOOR, KIOSK } from './layout'

type Ctx = CanvasRenderingContext2D

const WOOD = { body: '#8a5c38', light: '#b88250' }

export function drawKiosk(ctx: Ctx): void {
  const { left, right, roof } = KIOSK
  const width = right - left

  drawPlanks(
    ctx,
    { left: left + 2, top: roof + 4, width: width - 4, height: FLOOR - roof - 4 },
    WOOD.body,
    5,
  )

  fillRect(ctx, '#e8e4dc', left, roof, width, 4)
  fillRect(ctx, '#ffffff', left, roof, width, 1)
  fillRect(ctx, '#14100e', left + 2, roof + 4, width - 4, 8)
  drawText(ctx, 'COFFEE', left + 5, roof + 5, '#ffd890')

  for (let x = left; x < right; x += 4) {
    const color = (x / 4) % 2 ? '#e8e0d0' : '#b83a30'

    fillRect(ctx, color, x, roof + 12, 4, 4)
    fillRect(ctx, color, x + 1, roof + 16, 2, 1)
  }

  fillRect(ctx, '#e0a858', left + 5, roof + 17, width - 10, 15)
  fillRect(ctx, '#7a5230', left + 5, roof + 21, width - 10, 1)

  for (const [dx, color] of [
    [7, '#e8ecf0'],
    [11, '#c0402e'],
    [15, '#e8ecf0'],
    [19, '#3a7ab0'],
    [23, '#e8ecf0'],
  ] as const) {
    fillRect(ctx, color, left + dx, roof + 18, 2, 3)
  }

  fillRect(ctx, '#5a606c', left + 8, roof + 24, 8, 8)
  fillRect(ctx, '#c8d0d8', left + 8, roof + 24, 8, 2)
  fillRect(ctx, '#e8ecf0', left + 20, roof + 29, 3, 3)
  fillRect(ctx, WOOD.light, left, roof + 32, width, 2)
}
