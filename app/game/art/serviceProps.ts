import { drawText, fillEllipse, fillRect } from '../pixel'
import { BENCH, ROOM } from './serviceLayout'

type Ctx = CanvasRenderingContext2D

const LEFT = ROOM.left
const AUDIT = { x: LEFT + 56, y: 96, first: 847, period: 4, limit: 150 }
const TIN = { x: BENCH.x + 27, y: BENCH.top }
const POSTER = { x: LEFT + 311, y: 85 }
const MOTH = { period: 9, flight: 3, rise: 62 }

export function drawServiceProps(ctx: Ctx): void {
  drawAuditPanel(ctx)
  drawTin(ctx)
  drawPoster(ctx)
}

function drawAuditPanel(ctx: Ctx): void {
  const { x, y } = AUDIT
  fillRect(ctx, '#5a606c', x, y, 23, 20)
  fillRect(ctx, '#8a909c', x, y, 23, 1)
  drawText(ctx, 'AUDIT', x + 2, y + 3, '#e8e0c8')
  fillRect(ctx, '#0a0b10', x + 2, y + 10, 19, 8)
}

function drawTin(ctx: Ctx): void {
  const { x, y } = TIN
  fillRect(ctx, '#7a8a9a', x, y - 12, 19, 12)
  fillEllipse(ctx, x + 9, y - 12, 8, 1, '#1a1e24')
  fillRect(ctx, '#e0d8c0', x, y - 9, 19, 7)
  drawText(ctx, 'FUND', x + 2, y - 8, '#2a5a3a')
}

function drawPoster(ctx: Ctx): void {
  const { x, y } = POSTER
  fillRect(ctx, '#d8c890', x, y, 29, 20)
  fillRect(ctx, '#a02430', x, y, 29, 3)
  drawText(ctx, 'DO NOT', x + 3, y + 6, '#3a2a1a')
  drawText(ctx, 'UPDATE', x + 3, y + 13, '#a02430')
}

export function drawServicePropsLife(ctx: Ctx, clock: number): void {
  const count = AUDIT.first + (Math.floor(clock / AUDIT.period) % AUDIT.limit)
  drawText(ctx, String(count), AUDIT.x + 6, AUDIT.y + 12, '#ff5040')
  drawMoth(ctx, clock % MOTH.period)
}

function drawMoth(ctx: Ctx, time: number): void {
  if (time > MOTH.flight) return
  const progress = time / MOTH.flight
  const x = TIN.x + 9 + Math.sin(time * 5) * 5 * progress
  const y = TIN.y - 13 - progress * MOTH.rise
  const open = Math.floor(time * 14) % 2
  ctx.globalAlpha = Math.min(1, (1 - progress) * 4)
  fillRect(ctx, '#c8b898', x, y, 1, 2)
  for (const side of [-1, 1]) fillRect(ctx, '#a89878', x + side * (1 + open), y - open, 1, 1)
  ctx.globalAlpha = 1
}
