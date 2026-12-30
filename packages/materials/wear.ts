import { noise } from '../math/index.ts'
import { fillRect } from '../pixel/index.ts'
import type { Surface } from './tone.ts'

type Ctx = CanvasRenderingContext2D

const GRIME = '12,10,16'
const RUST = '104,54,30'

export function drawStreaks(
  ctx: Ctx,
  { left, top, width, height }: Surface,
  count: number,
  seed: number,
  strength = 0.22,
): void {
  for (let i = 0; i < count; i++) {
    const x = left + 3 + noise(i + 400 + seed) * (width - 6)
    const length = Math.min(height, 10 + noise(i + 30 + seed) * 34)

    for (let dy = 0; dy < length; dy++) {
      const alpha = (strength * (1 - dy / length)).toFixed(3)

      const streakColor = i % 4 ? GRIME : RUST
      const streakWidth = dy < length / 2 ? 2 : 1

      fillRect(
        ctx,
        `rgba(${streakColor},${alpha})`,
        x + Math.round(Math.sin(dy * 0.2 + i)),
        top + dy,
        streakWidth,
        1,
      )
    }
  }
}

export function drawDamp(
  ctx: Ctx,
  color: string,
  left: number,
  bottom: number,
  width: number,
  seed = 0,
): void {
  for (let dx = 0; dx < width; dx++) {
    const height = 1 + Math.round(noise(Math.floor(dx / 2) + 60 + seed) * 4)

    fillRect(ctx, color, left + dx, bottom - height, 1, height)
  }
}
