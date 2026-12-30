import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { FLOOR, LEFT, OUTFLOW_X, RIGHT } from './layout'

type Ctx = CanvasRenderingContext2D

const END = RIGHT - 10
const SURFACE = FLOOR + 6
export const GUTTER_FLOOR = FLOOR + 14

export function drawGutter(ctx: Ctx): void {
  fillRect(ctx, '#6e6660', LEFT, FLOOR, RIGHT - LEFT, 3)
  fillRect(ctx, '#938a80', LEFT, FLOOR, RIGHT - LEFT, 1)

  for (let x = LEFT; x < RIGHT - 6; x += 24) {
    fillRect(ctx, '#3a3432', x, FLOOR, 1, 3)
  }

  fillRect(ctx, '#141c1a', LEFT, FLOOR + 3, END - LEFT, 2)
  fillRect(ctx, '#3a5a4a', LEFT, FLOOR + 5, END - LEFT, 8)
  fillRect(ctx, '#6e6660', LEFT, FLOOR + 13, END - LEFT, 3)
  fillRect(ctx, '#938a80', LEFT, FLOOR + 13, END - LEFT, 1)
}

export function drawWater(ctx: Ctx, clock: number): void {
  for (let row = 0; row < 3; row++) {
    for (let x = LEFT + 5; x < END; x += 5) {
      const ripple = Math.floor(clock * 3 + x * 0.1)
      const isGlinting = noise(x * 1.7 + row * 19 + ripple) > 0.8

      if (isGlinting) {
        fillRect(ctx, 'rgba(120,170,150,.35)', x - ((clock * 7) % 5), SURFACE + row * 2, 3, 1)
      }
    }
  }

  for (let i = 0; i < 5; i++) {
    const waterColor = i % 2 ? '#6a9a8a' : '#9ac8b8'

    fillRect(ctx, waterColor, OUTFLOW_X - 1 + (i % 3), 150 + ((clock * 30 + i * 5) % 18), 1, 3)
  }
}

export function drawReflection(ctx: Ctx, x: number, level: number, clock: number): void {
  for (let row = 0; row < 4; row++) {
    ctx.globalAlpha = level * (0.55 - row * 0.12)

    fillRect(
      ctx,
      '#ffcf80',
      x - 4 + row + Math.sin(clock * 3 + row * 2) * 2,
      SURFACE + row * 2,
      8 - row,
      1,
    )
  }

  ctx.globalAlpha = 1
}
