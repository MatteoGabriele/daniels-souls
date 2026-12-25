import { ROWS, TILE } from '../../constants'
import { fillEllipse, fillRect } from '../../pixel'
import { drawDrip, type Drip } from './drip'
import { drawGauge, drawNeedle } from './gauge'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const PIPE_BOTTOM = 2 * TILE + 11
const GAUGE = { x: 5976, y: PIPE_BOTTOM + 7 }
const DRIPS: Drip[] = [
  { x: 6289, from: PIPE_BOTTOM, to: FLOOR, period: 2.1, color: '#8ae0ea' },
  { x: 6094, from: PIPE_BOTTOM, to: FLOOR, period: 3.4, color: '#8ae0ea' },
]

export function drawQuenchDetails(ctx: Ctx): void {
  fillRect(ctx, '#8ab0ba', GAUGE.x - 1, PIPE_BOTTOM, 2, 3)
  drawGauge(ctx, GAUGE)
}

export function drawQuenchFloor(ctx: Ctx): void {
  for (const { x } of DRIPS) fillEllipse(ctx, x, FLOOR, 10, 1, '#4ab0be')
}

export function drawQuenchLife(ctx: Ctx, clock: number): void {
  drawNeedle(ctx, GAUGE, 0.3 + Math.sin(clock * 0.8) * 0.08)
  for (const drip of DRIPS) drawDrip(ctx, drip, clock)
}
