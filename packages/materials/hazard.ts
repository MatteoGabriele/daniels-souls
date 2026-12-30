import { fillRect } from '../pixel/index.ts'
import type { Surface } from './tone.ts'

export function drawHazard(
  ctx: CanvasRenderingContext2D,
  { left, top, width, height }: Surface,
  dark: string,
  bright: string,
): void {
  for (let y = top; y < top + height; y++) {
    for (let dx = 0; dx < width; dx++) {
      const isDark = Boolean(Math.floor((dx + y) / 4) % 2)
      const stripeColor = isDark ? dark : bright

      fillRect(ctx, stripeColor, left + dx, y, 1, 1)
    }
  }
}
