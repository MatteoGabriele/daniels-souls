import type { WebCurtain } from '../ductLife'
import { drawThread, FAINT, THREAD } from './webs'

type Ctx = CanvasRenderingContext2D

const STRANDS = [-5, -2, 1, 4]
const RUNG_GAP = 4
const SWING_TIME = 1.2

export function drawWebCurtain(
  ctx: Ctx,
  curtain: WebCurtain,
  top: number,
  floor: number,
  clock: number,
): void {
  if (curtain.tornAt === null) {
    drawWhole(ctx, curtain.x, top, floor)
  } else {
    drawTorn(ctx, curtain.x, top, floor, clock - curtain.tornAt)
  }
}

function drawWhole(ctx: Ctx, x: number, top: number, floor: number): void {
  for (const [i, dx] of STRANDS.entries()) {
    drawThread(ctx, { x: x + dx, y: top }, { x: x + dx * 0.6, y: floor - 1 }, THREAD)

    const next = STRANDS[i + 1]

    if (next === undefined) {
      continue
    }

    for (let y = top + 2 + i; y < floor - 2; y += RUNG_GAP) {
      drawThread(ctx, { x: x + dx, y }, { x: x + next, y: y + 1 }, FAINT)
    }
  }
}

function drawTorn(ctx: Ctx, x: number, top: number, floor: number, age: number): void {
  const swing = Math.sin(age * 9) * 4 * Math.max(0, 1 - age / SWING_TIME)

  for (const [i, dx] of STRANDS.entries()) {
    const length = 4 + ((i * 5) % 7)

    drawThread(ctx, { x: x + dx, y: top }, { x: x + dx + swing, y: top + length }, THREAD)
    drawThread(ctx, { x: x + dx, y: floor - 1 }, { x: x + dx + 1, y: floor - 2 - (i % 2) }, FAINT)
  }
}
