import { fillRect } from '#engine/pixel'
import type { Point } from '../level'
import { VENT_SIZE } from '../vent'

type Ctx = CanvasRenderingContext2D

const SLITS = [4, 6, 8]

const RUST_SPOTS = [
  [1, 9],
  [7, 3],
  [6, 10],
] as const

const JOLT_TIME = 0.2
const { width, height } = VENT_SIZE

export function drawVentCover(
  ctx: Ctx,
  { x, y }: Point,
  { hits, joltAt }: { hits: number; joltAt: number },
  clock: number,
): void {
  const top = y - height
  const jolt = clock - joltAt < JOLT_TIME ? 1 : 0
  const left = x + jolt

  fillRect(ctx, '#020304', x, top, width, height)
  fillRect(ctx, '#3e4552', left, top + hits, width, height - 1 - hits)
  fillRect(ctx, '#646e7e', left, top + hits, width, 1)
  fillRect(ctx, '#242932', left, y - 2, width, 1)

  for (const slit of SLITS) {
    fillRect(ctx, '#030406', left + 2, top + slit, 6, 1)
  }

  for (const [dx, dy] of RUST_SPOTS) {
    fillRect(ctx, '#4e3c3a', left + dx, top + dy, 2, 1)
  }

  const screwOffsets = [1, width - 2]

  for (const dx of screwOffsets) {
    if (hits === 0) {
      fillRect(ctx, '#7c8696', left + dx, top + 2, 1, 1)
    }

    fillRect(ctx, '#7c8696', left + dx, y - 4, 1, 1)
  }
}

export function drawFallenCover(ctx: Ctx, { x, y }: Point): void {
  const left = x - 14
  const top = y - 2

  fillRect(ctx, '#8a94a4', left, top, 11, 1)
  fillRect(ctx, '#3e4552', left + 1, top + 1, 11, 1)
  fillRect(ctx, '#8a94a4', left - 1, top - 1, 2, 1)
}
