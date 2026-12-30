import { fillRect } from '#engine/pixel'
import type { Point } from '../level'

type Ctx = CanvasRenderingContext2D

export interface PaperStrip extends Point {
  length: number
  phase: number
}

const PAPER = { lit: '#a8a69a', shade: '#74746c', limp: '#4c4d4c', knot: '#54565a' }
const LIMP_LENGTH = 5
const FLUTTER = { speed: 9, curl: 0.6, reach: 1.4 }
const GUST = { speed: 1.3, droop: 0.22 }

export function drawPaperStrips(
  ctx: Ctx,
  strips: PaperStrip[],
  clock: number,
  isBlowing: boolean,
): void {
  const draw = isBlowing ? drawStrip : drawLimpStrip

  for (const strip of strips) {
    draw(ctx, strip, clock)
  }
}

function drawLimpStrip(ctx: Ctx, { x, y, length }: PaperStrip): void {
  fillRect(ctx, PAPER.limp, x - 1, y, 1, Math.min(length, LIMP_LENGTH))
  fillRect(ctx, PAPER.knot, x, y, 1, 1)
}

function drawStrip(ctx: Ctx, { x, y, length, phase }: PaperStrip, clock: number): void {
  const droop = GUST.droop * (0.5 + 0.5 * Math.sin(clock * GUST.speed))

  for (let i = 1; i <= length; i++) {
    const wave = clock * FLUTTER.speed + phase - i * FLUTTER.curl
    const sway = Math.sin(wave) * FLUTTER.reach * (i / length)

    const paperColor = Math.cos(wave) > -0.2 ? PAPER.lit : PAPER.shade

    fillRect(ctx, paperColor, x - i, y + i * droop + sway, 1, 1)
  }

  fillRect(ctx, PAPER.knot, x, y, 1, 1)
}
