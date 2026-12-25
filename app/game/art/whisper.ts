import type { Point } from '../level'
import { drawText } from '../pixel'

const START = { x: -5, y: -24 }
const DRIFT = { x: -3, y: -11 }
const FADE_FROM = 0.5

export function drawWhisper(ctx: CanvasRenderingContext2D, { x, y }: Point, age: number): void {
  const ease = 1 - (1 - age) ** 2
  ctx.globalAlpha = Math.min(1, (1 - age) / (1 - FADE_FROM)) * 0.9
  drawText(ctx, 'PSS', x + START.x + DRIFT.x * ease, y + START.y + DRIFT.y * ease, '#fff6d8')
  ctx.globalAlpha = 1
}
