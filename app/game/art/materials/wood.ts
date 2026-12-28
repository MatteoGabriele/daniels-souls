import { fillRect, noise } from '../../pixel'
import { drawGrain } from '../giantKitchen/shapes'
import { closeTone, scaleTone, type Surface } from './tone'

type Ctx = CanvasRenderingContext2D

const LONGEST = 92

export function drawPlanks(ctx: Ctx, { left, top, width, height }: Surface, color: string, plank: number, seed = 0): void {
  for (let dy = 0, row = 0; dy < height; dy += plank, row++) {
    const high = Math.min(plank, height - dy)
    for (let dx = -Math.floor(noise(row * 17 + seed) * LONGEST); dx < width; dx += LONGEST) {
      const from = Math.max(0, dx)
      const wide = Math.min(dx + LONGEST, width) - from
      const tone = closeTone(color, noise(row * 31 + dx + seed) * 0.8)
      fillRect(ctx, tone, left + from, top + dy, wide, high)
      drawGrain(ctx, tone, left + from, top + dy, wide, high)
      fillRect(ctx, scaleTone(tone, 1.12), left + from, top + dy + 1, wide, 1)
      fillRect(ctx, scaleTone(color, 0.7), left + from, top + dy, 1, high)
    }
    fillRect(ctx, scaleTone(color, 0.72), left, top + dy, width, 1)
  }
}
