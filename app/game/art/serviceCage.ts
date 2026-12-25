import { drawText, fillEllipse, fillRect } from '../pixel'
import { CAGE } from './serviceLayout'

type Ctx = CanvasRenderingContext2D

const MESH = 8
const WIRE = 'rgba(150,158,172,.42)'
const STEEL = { fill: '#6a707c', light: '#9aa0ac', dark: '#3a3e48' }

export function drawCage(ctx: Ctx): void {
  const { left, right, top, bottom } = CAGE
  const width = right - left
  const middle = left + Math.floor(width / 2)
  ctx.clearRect(left, top, width, bottom - top)
  for (let y = 0; y < bottom - top; y++) {
    for (let x = 0; x < width; x++) {
      if ((x + y) % MESH === 0 || (x - y + MESH * 20) % MESH === 0) fillRect(ctx, WIRE, left + x, top + y, 1, 1)
    }
  }
  for (const x of [left - 3, middle - 1, right]) {
    fillRect(ctx, STEEL.fill, x, top - 3, 3, bottom - top + 3)
    fillRect(ctx, STEEL.light, x, top - 3, 1, bottom - top + 3)
  }
  fillRect(ctx, STEEL.fill, left - 3, top - 3, width + 6, 3)
  fillRect(ctx, STEEL.light, left - 3, top - 3, width + 6, 1)
  fillRect(ctx, STEEL.dark, left, bottom - 2, width, 2)
  drawPadlock(ctx, middle, top + 28)
  fillRect(ctx, '#2a2c30', left, top - 12, width, 9)
  drawText(ctx, 'MAINTAINERS ONLY', left + 3, top - 10, '#e0cc88')
}

function drawPadlock(ctx: Ctx, x: number, y: number): void {
  for (let i = -6; i <= 6; i++) fillRect(ctx, i % 2 ? '#b0b6c0' : '#5a606c', x + i, y + Math.round((36 - i * i) / 14), 1, 2)
  fillEllipse(ctx, x, y + 4, 2, 2, '#c8ccd4')
  fillRect(ctx, '#d89a34', x - 3, y + 5, 7, 6)
  fillRect(ctx, '#ffd070', x - 3, y + 5, 7, 1)
  fillRect(ctx, '#3a2a14', x, y + 7, 1, 2)
}
