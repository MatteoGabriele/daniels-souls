import { clamp } from '../math/index.ts'
import { fillRect, mixColor, scaleColor } from '../pixel/index.ts'

type Ctx = CanvasRenderingContext2D

export interface Run {
  x: number
  y: number
  length: number
  size: number
  color: string
  upright?: boolean
}

const PIPE_TONES = [0.5, 0.85, 1.25, 0.95, 0.55]
const COLLAR_TONES = [0.55, 0.95, 1.4, 1.05, 0.6]

const rampOf = (color: string, tones: readonly number[]): string[] =>
  tones.map((tone) => scaleColor(color, tone))

function toneAt(ramp: readonly string[], share: number): string {
  const at = clamp(share * (ramp.length - 1), 0, ramp.length - 1.001)

  return mixColor(
    ramp[Math.floor(at)] ?? '#000000',
    ramp[Math.floor(at) + 1] ?? '#000000',
    Math.round((at % 1) * 3) / 3,
  )
}

/** Draws a pipe. The ramp gives the colors from one side to the other. */
export function drawPipe(
  ctx: Ctx,
  x: number,
  y: number,
  length: number,
  size: number,
  ramp: readonly string[],
  upright = false,
): void {
  for (let i = 0; i < size; i++) {
    const color = toneAt(ramp, (i + 0.5) / size)

    if (upright) {
      fillRect(ctx, color, x + i, y, 1, length)
    } else {
      fillRect(ctx, color, x, y + i, length, 1)
    }
  }
}

/** Draws a ring that connects two pipes, with its shadow. */
export function drawFlange(
  ctx: Ctx,
  x: number,
  y: number,
  size: number,
  ramp: readonly string[],
  upright = false,
): void {
  if (upright) {
    drawPipe(ctx, x - 1, y, 3, size + 2, ramp, true)
    fillRect(ctx, 'rgba(0,0,0,.4)', x - 1, y + 3, size + 2, 1)

    return
  }

  drawPipe(ctx, x, y - 1, 3, size + 2, ramp)
  fillRect(ctx, 'rgba(0,0,0,.4)', x + 3, y - 1, 1, size + 2)
}

/** Draws a pipe in one color. A collar gap above 0 adds a flange at each gap. */
export function drawRun(
  ctx: Ctx,
  { x, y, length, size, color, upright = false }: Run,
  collarGap = 0,
): void {
  drawPipe(ctx, x, y, length, size, rampOf(color, PIPE_TONES), upright)

  if (!collarGap) {
    return
  }

  const collar = rampOf(color, COLLAR_TONES)

  for (let at = collarGap / 2; at < length - 4; at += collarGap) {
    if (upright) {
      drawFlange(ctx, x, y + at, size, collar, true)
    } else {
      drawFlange(ctx, x + at, y, size, collar)
    }
  }
}
