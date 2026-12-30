import { noise } from '../math/index.ts'
import { fillRect, scaleColor } from '../pixel/index.ts'
import { closeTone, darker, lighter, type Surface } from './tone.ts'

type Ctx = CanvasRenderingContext2D

const LONGEST = 92

/** Draws short lines along the wood. */
export function drawGrain(
  ctx: Ctx,
  color: string,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  for (let row = 1; row < height - 1; row++) {
    for (let from = 2; from < width - 4;) {
      const seed = row * 31 + from * 7 + x
      const length = 3 + Math.floor(noise(seed) * 9)

      if (noise(seed + 5) > 0.6) {
        const grainColor = noise(seed + 9) > 0.4 ? darker(color, 0.16) : lighter(color, 0.1)

        fillRect(ctx, grainColor, x + from, y + row, Math.min(length, width - 2 - from), 1)
      }

      from += length + 3
    }
  }
}

export function drawPlanks(
  ctx: Ctx,
  { left, top, width, height }: Surface,
  color: string,
  plank: number,
  seed = 0,
): void {
  for (let dy = 0, row = 0; dy < height; dy += plank, row++) {
    const high = Math.min(plank, height - dy)

    const hiddenLength = Math.floor(noise(row * 17 + seed) * LONGEST)

    for (let dx = -hiddenLength; dx < width; dx += LONGEST) {
      const from = Math.max(0, dx)
      const wide = Math.min(dx + LONGEST, width) - from
      const tone = closeTone(color, noise(row * 31 + dx + seed) * 0.8)

      fillRect(ctx, tone, left + from, top + dy, wide, high)
      drawGrain(ctx, tone, left + from, top + dy, wide, high)
      fillRect(ctx, scaleColor(tone, 1.12), left + from, top + dy + 1, wide, 1)
      fillRect(ctx, scaleColor(color, 0.7), left + from, top + dy, 1, high)
    }

    fillRect(ctx, scaleColor(color, 0.72), left, top + dy, width, 1)
  }
}
