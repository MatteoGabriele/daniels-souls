import { fillEllipse, fillRect } from '#engine/pixel'
import type { Point } from '../../level'

type Ctx = CanvasRenderingContext2D

const RADIUS = 4

export function drawGauge(ctx: Ctx, { x, y }: Point): void {
  fillEllipse(ctx, x, y, RADIUS + 1, RADIUS + 1, '#7a6a4a')
  fillEllipse(ctx, x, y, RADIUS, RADIUS, '#d8d0b8')
  fillRect(ctx, '#c0402e', x + 2, y - 2, 1, 2)
}

export function drawNeedle(ctx: Ctx, { x, y }: Point, level: number): void {
  const angle = Math.PI * (1 + level)

  for (let i = 0; i < RADIUS; i++) {
    fillRect(ctx, '#14100e', x + Math.cos(angle) * i, y + Math.sin(angle) * i, 1, 1)
  }
}
