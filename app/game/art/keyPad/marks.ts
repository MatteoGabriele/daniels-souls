import { seededRandom } from '#engine/math'
import { fillRect } from '#engine/pixel'
import type { Box } from './layout'

type Ctx = CanvasRenderingContext2D

export function drawScratch(
  ctx: Ctx,
  x: number,
  y: number,
  length: number,
  slope: number,
  light: string,
  dark: string,
): void {
  for (let i = 0; i < length; i++) {
    const row = y + i * slope + Math.sin(i * 0.4 + x) * 0.6

    fillRect(ctx, dark, x + i, row + 1, 1, 1)

    if ((i * 7 + x) % 11 > 1) {
      fillRect(ctx, light, x + i, row, 1, 1)
    }
  }
}

export function speckle(ctx: Ctx, box: Box, count: number, color: string, seed: number): void {
  const random = seededRandom(seed)

  for (let i = 0; i < count; i++) {
    fillRect(
      ctx,
      color,
      box.x + Math.floor(random() * box.width),
      box.y + Math.floor(random() * box.height),
      1 + Math.floor(random() * 2),
      1,
    )
  }
}

export function drawStain(
  ctx: Ctx,
  x: number,
  y: number,
  radius: number,
  colors: readonly string[],
  seed: number,
): void {
  const random = seededRandom(seed)

  for (let row = -radius; row <= radius; row++) {
    for (let col = -radius; col <= radius; col++) {
      const reach = Math.hypot(row, col) / radius + random() * 0.55
      const color = colors[Math.floor(reach * colors.length)]

      if (color) {
        fillRect(ctx, color, x + col, y + row, 1, 1)
      }
    }
  }
}
