import { fillEllipse, fillRect, mixColor, noise } from '../../pixel'

type Ctx = CanvasRenderingContext2D

export const lighter = (color: string, share = 0.25) => mixColor(color, '#fff0d0', share)
export const darker = (color: string, share = 0.35) => mixColor(color, '#140c18', share)

export function drawBoard(ctx: Ctx, color: string, x: number, y: number, width: number, height: number): void {
  fillRect(ctx, color, x, y, width, height)
  fillRect(ctx, lighter(color), x, y, width, 1)
  fillRect(ctx, lighter(color, 0.12), x, y, 1, height)
  fillRect(ctx, darker(color), x, y + height - 1, width, 1)
  fillRect(ctx, darker(color, 0.25), x + width - 1, y, 1, height)
}

export function drawGrain(ctx: Ctx, color: string, x: number, y: number, width: number, height: number): void {
  for (let row = 1; row < height - 1; row++) {
    for (let from = 2; from < width - 4;) {
      const seed = row * 31 + from * 7 + x
      const length = 3 + Math.floor(noise(seed) * 9)
      if (noise(seed + 5) > 0.6) fillRect(ctx, noise(seed + 9) > 0.4 ? darker(color, 0.16) : lighter(color, 0.1), x + from, y + row, Math.min(length, width - 2 - from), 1)
      from += length + 3
    }
  }
}

export function drawKnob(ctx: Ctx, color: string, x: number, y: number, radius = 3): void {
  fillEllipse(ctx, x + 1, y + 1, radius, radius, 'rgba(10,6,14,.5)')
  fillEllipse(ctx, x, y, radius, radius, darker(color, 0.2))
  fillEllipse(ctx, x, y - 1, radius - 1, radius - 1, color)
  fillRect(ctx, lighter(color, 0.6), x - 1, y - radius + 1, 2, 1)
}

export function drawJar(ctx: Ctx, color: string, x: number, bottom: number, width: number, height: number): void {
  const top = bottom - height
  fillRect(ctx, darker(color, 0.65), x - 1, top - 1, width + 2, height + 1)
  for (let column = 0; column < width; column++) {
    const share = column / (width - 1)
    const tone = share < 0.12 ? color : share < 0.34 ? lighter(color, 0.3) : share < 0.66 ? color : share < 0.86 ? darker(color, 0.2) : darker(color, 0.4)
    fillRect(ctx, tone, x + column, top, 1, height)
  }
  fillRect(ctx, lighter(color, 0.4), x + 1, top, width - 2, 1)
  fillRect(ctx, darker(color, 0.4), x, bottom - 1, width, 1)
}

const BALL_LIGHT = [-0.42, -0.72, 0.55] as const
const BALL_TONES = 6

export function drawBall(ctx: Ctx, color: string, x: number, y: number, wide: number, high: number): void {
  for (let dy = -high; dy <= high; dy++) {
    for (let dx = -wide; dx <= wide; dx++) {
      const [across, down] = [dx / (wide + 0.4), dy / (high + 0.4)]
      const edge = across ** 2 + down ** 2
      if (edge > 1) continue
      const light = across * BALL_LIGHT[0] + down * BALL_LIGHT[1] + Math.sqrt(1 - edge) * BALL_LIGHT[2]
      const tone = Math.round((light + (noise(x * 3 + dx * 7 + dy * 13) - 0.5) * 0.16) * BALL_TONES) / BALL_TONES
      fillRect(ctx, tone > 0.5 ? lighter(color, (tone - 0.5) * 0.7) : darker(color, Math.min(0.75, (0.5 - tone) * 0.9)), x + dx, y + dy, 1, 1)
    }
  }
}

export function cloudAt(x: number, y: number, size: number): number {
  const [col, row] = [Math.floor(x / size), Math.floor(y / size)]
  const [across, down] = [x / size - col, y / size - row]
  const corner = (dx: number, dy: number) => noise((col + dx) * 57 + (row + dy) * 131)
  const top = corner(0, 0) * (1 - across) + corner(1, 0) * across
  const bottom = corner(0, 1) * (1 - across) + corner(1, 1) * across
  return top * (1 - down) + bottom * down
}
