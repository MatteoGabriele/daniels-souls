import { fillRect } from '../../pixel'
import type { Surface } from './tone'

export function drawHazard(ctx: CanvasRenderingContext2D, { left, top, width, height }: Surface, dark: string, bright: string): void {
  for (let y = top; y < top + height; y++) {
    for (let dx = 0; dx < width; dx++) fillRect(ctx, Math.floor((dx + y) / 4) % 2 ? dark : bright, left + dx, y, 1, 1)
  }
}
