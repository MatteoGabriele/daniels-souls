import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

export type SpinnerKind = 'dots' | 'line' | 'bounce'

interface Screen {
  x: number
  y: number
  width: number
  height: number
}

const DOTS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [1, 2],
  [1, 3],
  [0, 3],
  [0, 2],
  [0, 1],
] as const

const LINES = [
  [
    [2, 0],
    [2, 1],
    [2, 2],
    [2, 3],
    [2, 4],
  ],
  [
    [4, 0],
    [3, 1],
    [2, 2],
    [1, 3],
    [0, 4],
  ],
  [
    [0, 2],
    [1, 2],
    [2, 2],
    [3, 2],
    [4, 2],
  ],
  [
    [0, 0],
    [1, 1],
    [2, 2],
    [3, 3],
    [4, 4],
  ],
] as const

const RATE = { dots: 11, line: 8, bounce: 9 }
const TAIL = [1, 0.75, 0.5, 0.28]
const LOG = { rows: 3, gap: 3, pace: 1.6 }
const BLOCK = 3

export function drawSpinner(
  ctx: Ctx,
  kind: SpinnerKind,
  { x, y, width, height }: Screen,
  color: string,
  clock: number,
): void {
  const step = Math.floor(clock * RATE[kind])
  const top = y + Math.floor((height - 7) / 2)

  if (kind === 'bounce') {
    drawBounce(ctx, x + 2, y + Math.floor(height / 2) - 1, width - 4, color, step)

    return
  }

  if (kind === 'dots') {
    drawDots(ctx, x + 2, top, color, step)
  } else {
    drawLine(ctx, x + 1, top + 1, color, step)
  }

  drawLog(ctx, x + 7, top, width - 9, color, clock)
}

function drawDots(ctx: Ctx, x: number, y: number, color: string, step: number): void {
  TAIL.forEach((strength, i) => {
    const [column, row] = DOTS[(step - i + DOTS.length * 4) % DOTS.length] ?? [0, 0]

    ctx.globalAlpha = strength
    fillRect(ctx, color, x + column * 2, y + row * 2, 1, 1)
  })

  ctx.globalAlpha = 1
}

function drawLine(ctx: Ctx, x: number, y: number, color: string, step: number): void {
  for (const [column, row] of LINES[step % LINES.length] ?? []) {
    fillRect(ctx, color, x + column, y + row, 1, 1)
  }
}

function drawBounce(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  color: string,
  step: number,
): void {
  const edges = [x, x + width - 1]

  for (const edge of edges) {
    fillRect(ctx, color, edge, y - 1, 1, 4)
  }

  const room = width - 4 - BLOCK
  const at = step % (room * 2)

  ctx.globalAlpha = 0.3
  fillRect(ctx, color, x + 2, y, width - 4, 2)
  ctx.globalAlpha = 1

  let blockShift: number

  if (at > room) {
    blockShift = room * 2 - at
  } else {
    blockShift = at
  }

  fillRect(ctx, color, x + 2 + blockShift, y, BLOCK, 2)
}

function drawLog(
  ctx: Ctx,
  x: number,
  y: number,
  width: number,
  color: string,
  clock: number,
): void {
  const scroll = Math.floor(clock / LOG.pace)

  ctx.globalAlpha = 0.55

  for (let row = 0; row < LOG.rows; row++) {
    fillRect(
      ctx,
      color,
      x,
      y + row * LOG.gap,
      2 + Math.floor(noise((scroll + row) * 7.3) * (width - 1)),
      1,
    )
  }

  ctx.globalAlpha = 1
}
