import type { Point } from '../level'
import { fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export interface PaperStrip extends Point {
  length: number
  phase: number
}

const PAPER = { lit: '#a8a69a', shade: '#74746c', knot: '#54565a' }
const FLUTTER = { speed: 9, curl: 0.6, reach: 1.4 }
const GUST = { speed: 1.3, droop: 0.22 }

export function drawPaperStrips(ctx: Ctx, strips: PaperStrip[], clock: number): void {
  for (const strip of strips) drawStrip(ctx, strip, clock)
}

export function drawLimpStrips(ctx: Ctx, strips: PaperStrip[], floor: number): void {
  for (const { x, y, length } of strips) {
    for (let i = 1; i <= length; i++) {
      const fallen = Math.max(0, y + i - floor)
      fillRect(ctx, i % 4 === 0 ? PAPER.shade : PAPER.lit, x - 1 - fallen, Math.min(y + i, floor), 1, 1)
    }
    fillRect(ctx, PAPER.knot, x, y, 1, 1)
  }
}

function drawStrip(ctx: Ctx, { x, y, length, phase }: PaperStrip, clock: number): void {
  const droop = GUST.droop * (0.5 + 0.5 * Math.sin(clock * GUST.speed))
  for (let i = 1; i <= length; i++) {
    const wave = clock * FLUTTER.speed + phase - i * FLUTTER.curl
    const sway = Math.sin(wave) * FLUTTER.reach * (i / length)
    fillRect(ctx, Math.cos(wave) > -0.2 ? PAPER.lit : PAPER.shade, x - i, y + i * droop + sway, 1, 1)
  }
  fillRect(ctx, PAPER.knot, x, y, 1, 1)
}
