import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { drawOldBricks } from '../oldBricks'
import { FLOOR, LEFT, RIGHT, ROOF } from './layout'

type Ctx = CanvasRenderingContext2D

const WIDTH = RIGHT - LEFT
const PAINT_TOP = 136
const BRICK_SEED = 9

function bareBricks(dx: number): number {
  const shortWave = Math.sin(dx * 0.09) * 5
  const longWave = Math.sin(dx * 0.023 + 2) * 9
  const roughness = noise(dx) * 2

  return Math.max(0, 5 + shortWave + longWave + roughness)
}

export function drawWall(ctx: Ctx): void {
  drawOldBricks(ctx, LEFT, ROOF, WIDTH, FLOOR - ROOF, BRICK_SEED)

  for (let dx = 0; dx < WIDTH; dx++) {
    const top = ROOF + bareBricks(dx)

    fillRect(ctx, '#5c5e5c', LEFT + dx, top, 1, FLOOR - top)
    fillRect(ctx, '#74766f', LEFT + dx, top, 1, 1)
  }

  for (let y = ROOF + 21; y < 126; y += 9) {
    fillRect(ctx, '#525452', LEFT, y, WIDTH, 1)
  }

  fillRect(ctx, '#4c5848', LEFT, PAINT_TOP, WIDTH, FLOOR - PAINT_TOP)
  fillRect(ctx, '#a8782e', LEFT, PAINT_TOP - 3, WIDTH, 2)

  for (let x = LEFT + 30; x < RIGHT; x += 64) {
    fillRect(ctx, '#3e403e', x, ROOF, 1, FLOOR - ROOF)
    fillRect(ctx, '#6c6e6a', x + 1, ROOF, 1, FLOOR - ROOF)
  }

  drawDamp(ctx)
}

function drawDamp(ctx: Ctx): void {
  for (let i = 0; i < 11; i++) {
    fillRect(
      ctx,
      'rgba(40,34,26,.3)',
      LEFT + 6 + noise(i * 3.3) * (WIDTH - 16),
      ROOF + 14,
      2 + Math.round(noise(i) * 3),
      14 + Math.round(noise(i * 7) * 34),
    )
  }

  const dampOffsets = [96, 230, 296]

  for (const dx of dampOffsets) {
    fillRect(ctx, 'rgba(150,74,40,.4)', LEFT + dx, ROOF + 12, 1, 28)
  }

  for (let dx = 0; dx < WIDTH; dx++) {
    const damp = 2 + Math.round(noise(Math.floor(dx / 2) + 60) * 4)

    fillRect(ctx, '#38463a', LEFT + dx, FLOOR - damp, 1, damp)
  }
}

export function drawFloor(ctx: Ctx): void {
  fillRect(ctx, '#5a5a56', LEFT, FLOOR, WIDTH, 4)
  fillRect(ctx, '#82827a', LEFT, FLOOR, WIDTH, 1)

  for (let x = LEFT; x < RIGHT; x += 28) {
    fillRect(ctx, '#33332f', x, FLOOR, 1, 4)
  }
}
