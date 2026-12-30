import { fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../../constants'
import { drawDrip, type Drip } from './drip'
import { drawGauge, drawNeedle } from './gauge'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const PIPE_BOTTOM = 2 * TILE + 11
const GAUGE = { x: 6552, y: PIPE_BOTTOM + 7 }

const DRIPS: Drip[] = [
  { x: 6865, from: PIPE_BOTTOM, to: FLOOR, period: 2.1, color: '#8ae0ea' },
  { x: 6670, from: PIPE_BOTTOM, to: FLOOR, period: 3.4, color: '#8ae0ea' },
]

export function drawQuenchDetails(ctx: Ctx): void {
  fillRect(ctx, '#8ab0ba', GAUGE.x - 1, PIPE_BOTTOM, 2, 3)
  drawGauge(ctx, GAUGE)
}

export function drawQuenchFloor(ctx: Ctx): void {
  for (const { x } of DRIPS) {
    fillRect(ctx, '#4ab0be', x - 10, FLOOR, 21, 1)
  }
}

export function drawQuenchLife(ctx: Ctx, clock: number): void {
  drawNeedle(ctx, GAUGE, 0.3 + Math.sin(clock * 0.8) * 0.08)

  for (const drip of DRIPS) {
    drawDrip(ctx, drip, clock)
  }
}
