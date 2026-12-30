import { fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../../constants'
import { drawGauge, drawNeedle } from './gauge'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE

const GAUGES = [
  { x: 3473, y: 112 },
  { x: 4166, y: 112 },
]

const CART = { x: 3598, width: 18 }
const BATS = [4238, 4247, 4265]
const TUNNEL_ROOF = 5 * TILE

export function drawForgeDetails(ctx: Ctx): void {
  for (const gauge of GAUGES) {
    fillRect(ctx, '#8a5a3a', gauge.x - 1, gauge.y - 30, 2, 30)
    drawGauge(ctx, gauge)
  }
}

export function drawForgeFloor(ctx: Ctx): void {
  const { x, width } = CART

  fillRect(ctx, '#8a7a72', x - 8, FLOOR - 1, width + 14, 1)
  fillRect(ctx, '#6a5a54', x, FLOOR - 11, width, 7)
  fillRect(ctx, '#a08a7c', x - 1, FLOOR - 11, width + 2, 1)

  const slotOffsets = [3, 8, 13]

  for (const dx of slotOffsets) {
    fillRect(ctx, '#3a2c28', x + dx, FLOOR - 9, 1, 5)
  }

  for (const [dx, height] of [
    [1, 2],
    [5, 4],
    [10, 3],
    [14, 2],
  ] as const) {
    fillRect(ctx, '#2a2226', x + dx, FLOOR - 11 - height, 4, height)
  }

  const footOffsets = [2, width - 6]

  for (const dx of footOffsets) {
    fillRect(ctx, '#1a1416', x + dx, FLOOR - 4, 4, 3)
  }
}

export function drawForgeDetailLife(ctx: Ctx, clock: number): void {
  GAUGES.forEach((gauge, i) => {
    const tremble = Math.sin(clock * 9 + i) * 0.05
    const drift = Math.sin(clock * 1.3 + i * 2) * 0.12

    drawNeedle(ctx, gauge, 0.68 + tremble + drift)
  })

  BATS.forEach((x, i) => drawBat(ctx, x, clock + i * 1.7))
}

function drawBat(ctx: Ctx, x: number, clock: number): void {
  const sway = Math.round(Math.sin(clock * 0.9) * 0.6)

  fillRect(ctx, '#140c12', x, TUNNEL_ROOF, 1, 2)
  fillRect(ctx, '#1c1218', x - 1 + sway, TUNNEL_ROOF + 2, 3, 5)
  fillRect(ctx, '#140c12', x + sway, TUNNEL_ROOF + 7, 1, 1)

  if (clock % 5 < 0.25) {
    fillRect(ctx, '#e8a040', x + sway, TUNNEL_ROOF + 6, 1, 1)
  }
}
