import { addGlow, drawText, fillRect } from '../pixel'
import { DEN, TUBE } from './jamesLayout'
import { drawLightCone } from './loft/props'

type Ctx = CanvasRenderingContext2D

const { x: X, y: Y } = TUBE
const TOP = DEN.ceiling
const SIGN = { x: X - 41, y: TOP + 2 }

export function drawTubeLight(ctx: Ctx, clock: number): void {
  const power = 0.9 + Math.sin(clock * 1.3) * 0.06
  drawLightCone(ctx, X, Y + 3, DEN.floor, 9, 46, '120,190,190', 0.1 * power)
  addGlow(ctx, 'rgba(140,220,210,.45)', X, Y + 4, 18, 0.7 * power)
  addGlow(ctx, 'rgba(74,232,154,.3)', SIGN.x + 13, SIGN.y + 5, 20, 0.7)
}

export function drawLatestTube(ctx: Ctx): void {
  fillRect(ctx, '#2c3644', X - 8, TOP, 16, Y - TOP)
  fillRect(ctx, '#121922', X - 6, TOP, 12, Y - TOP)
  fillRect(ctx, '#8ba2b6', X - 6, TOP, 1, Y - TOP)
  fillRect(ctx, 'rgba(180,210,230,.25)', X - 4, TOP, 1, Y - TOP)
  fillRect(ctx, '#6a5430', X - 9, TOP + 3, 18, 3)
  fillRect(ctx, '#a88c54', X - 9, TOP + 3, 18, 1)
  for (const dx of [-7, 6]) fillRect(ctx, '#d8bc80', X + dx, TOP + 4, 1, 1)
  fillRect(ctx, '#a88c54', X - 10, Y - 1, 20, 1)
  fillRect(ctx, '#7c6238', X - 11, Y, 22, 2)
  fillRect(ctx, '#463620', X - 10, Y + 2, 20, 1)
  fillRect(ctx, '#0c141a', SIGN.x, SIGN.y, 27, 9)
  fillRect(ctx, '#2a3a42', SIGN.x, SIGN.y, 27, 1)
  drawText(ctx, 'LATEST', SIGN.x + 2, SIGN.y + 2, '#4ae89a')
}
