import { fillRect } from '#engine/pixel'
import type { Point } from '../level'

type Ctx = CanvasRenderingContext2D

const HALF = 9
const STEPS = 5
const SOFFIT = { top: 26, run: 4, drop: 4 }
const SOFFIT_SHADES = ['#16262e', '#1c323a', '#234048', '#2a4a54']

export function drawStairsUp(ctx: Ctx, { x, y }: Point): void {
  for (let step = 0; step < STEPS; step++) {
    const stepColor = step % 2 ? '#2a4a54' : '#3a6a74'

    fillRect(ctx, stepColor, x - 7 + step, y - 3 - step * 3, 15 - step * 2, 2)
  }
}

export function drawStairsDown(ctx: Ctx, { x, y }: Point): void {
  const right = x + HALF + 1

  for (const [i, shade] of SOFFIT_SHADES.entries()) {
    const left = x - HALF + (i + 1) * SOFFIT.run
    const top = y - SOFFIT.top + i * SOFFIT.drop

    fillRect(ctx, shade, left, top, right - left, SOFFIT.drop)
    fillRect(ctx, '#3a6a74', left, top + SOFFIT.drop - 1, Math.min(SOFFIT.run, right - left), 1)
  }

  for (let i = 0; i <= HALF * 2; i++) {
    const rail = y - 12 + Math.floor(i / 2)

    fillRect(ctx, '#7ab0ba', x - HALF + i, rail, 1, 1)

    if (i % 5 === 1) {
      fillRect(ctx, '#3a6a74', x - HALF + i, rail + 1, 1, y - rail - 1)
    }
  }

  fillRect(ctx, '#3a6a74', x - HALF, y - 1, 5, 1)
}
