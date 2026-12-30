import { noise } from '#engine/math'
import { darker, lighter } from '#engine/materials'
import { fillEllipse, fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

export function drawBoard(
  ctx: Ctx,
  color: string,
  x: number,
  y: number,
  width: number,
  height: number,
): void {
  fillRect(ctx, color, x, y, width, height)
  fillRect(ctx, lighter(color), x, y, width, 1)
  fillRect(ctx, lighter(color, 0.12), x, y, 1, height)
  fillRect(ctx, darker(color), x, y + height - 1, width, 1)
  fillRect(ctx, darker(color, 0.25), x + width - 1, y, 1, height)
}

export function drawKnob(ctx: Ctx, color: string, x: number, y: number, radius = 3): void {
  fillEllipse(ctx, x + 1, y + 1, radius, radius, 'rgba(10,6,14,.5)')
  fillEllipse(ctx, x, y, radius, radius, darker(color, 0.2))
  fillEllipse(ctx, x, y - 1, radius - 1, radius - 1, color)
  fillRect(ctx, lighter(color, 0.6), x - 1, y - radius + 1, 2, 1)
}

/** The bands of a round metal surface, from left to right. Each share goes from 0 to 1. */
export interface RoundLight {
  shineFrom: number
  shineTo: number
  shine: number
  shadeFrom: number
  shade: number
  edgeFrom: number
  edge: number
}

const POT_LIGHT: RoundLight = {
  shineFrom: 0.12,
  shineTo: 0.34,
  shine: 0.3,
  shadeFrom: 0.66,
  shade: 0.2,
  edgeFrom: 0.86,
  edge: 0.4,
}

export function roundTone(color: string, share: number, light: RoundLight): string {
  if (share >= light.edgeFrom) {
    return darker(color, light.edge)
  }

  if (share >= light.shadeFrom) {
    return darker(color, light.shade)
  }

  const isShiny = share >= light.shineFrom && share < light.shineTo

  return isShiny ? lighter(color, light.shine) : color
}

export function drawJar(
  ctx: Ctx,
  color: string,
  x: number,
  bottom: number,
  width: number,
  height: number,
): void {
  const top = bottom - height

  fillRect(ctx, darker(color, 0.65), x - 1, top - 1, width + 2, height + 1)

  for (let column = 0; column < width; column++) {
    const share = column / (width - 1)

    fillRect(ctx, roundTone(color, share, POT_LIGHT), x + column, top, 1, height)
  }

  fillRect(ctx, lighter(color, 0.4), x + 1, top, width - 2, 1)
  fillRect(ctx, darker(color, 0.4), x, bottom - 1, width, 1)
}

const BALL_LIGHT = [-0.42, -0.72, 0.55] as const
const BALL_TONES = 6

export function drawBall(
  ctx: Ctx,
  color: string,
  x: number,
  y: number,
  wide: number,
  high: number,
): void {
  for (let dy = -high; dy <= high; dy++) {
    for (let dx = -wide; dx <= wide; dx++) {
      const across = dx / (wide + 0.4)
      const down = dy / (high + 0.4)
      const edge = across ** 2 + down ** 2

      if (edge > 1) {
        continue
      }

      const light =
        across * BALL_LIGHT[0] + down * BALL_LIGHT[1] + Math.sqrt(1 - edge) * BALL_LIGHT[2]

      const grain = (noise(x * 3 + dx * 7 + dy * 13) - 0.5) * 0.16
      const tone = Math.round((light + grain) * BALL_TONES) / BALL_TONES

      let pixelColor: string

      if (tone > 0.5) {
        pixelColor = lighter(color, (tone - 0.5) * 0.7)
      } else {
        pixelColor = darker(color, Math.min(0.75, (0.5 - tone) * 0.9))
      }

      fillRect(ctx, pixelColor, x + dx, y + dy, 1, 1)
    }
  }
}

export function cloudAt(x: number, y: number, size: number): number {
  const col = Math.floor(x / size)
  const row = Math.floor(y / size)
  const across = x / size - col
  const down = y / size - row
  const corner = (dx: number, dy: number) => noise((col + dx) * 57 + (row + dy) * 131)
  const top = corner(0, 0) * (1 - across) + corner(1, 0) * across
  const bottom = corner(0, 1) * (1 - across) + corner(1, 1) * across

  return top * (1 - down) + bottom * down
}
