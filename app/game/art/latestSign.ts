import { fillRect } from '#engine/pixel'
import { DEN, NEON } from './jamesLayout'
import { drawTube, makeTube, trace, type Tube } from './neonTube'

type Ctx = CanvasRenderingContext2D
type Dot = readonly [number, number]
type Stroke = [number, number][]

const GAP = 2
const HEIGHT = 7
const BOX = { width: 5, height: 4 }
const WEAK = { letter: 4, period: 6.4, drops: [0.3, 0.46, 0.9], length: 0.07 }

const L = {
  width: 4,
  strokes: [
    [
      [0, 0],
      [0, 6],
      [3, 6],
    ],
  ] as Stroke[],
}

const A = {
  width: 4,
  strokes: [
    [
      [0, 6],
      [0, 1],
      [1, 0],
      [2, 0],
      [3, 1],
      [3, 6],
    ],
    [
      [0, 4],
      [3, 4],
    ],
  ] as Stroke[],
}

const T = {
  width: 5,
  strokes: [
    [
      [0, 0],
      [4, 0],
    ],
    [
      [2, 0],
      [2, 6],
    ],
  ] as Stroke[],
}

const E = {
  width: 4,
  strokes: [
    [
      [3, 0],
      [0, 0],
      [0, 6],
      [3, 6],
    ],
    [
      [0, 3],
      [2, 3],
    ],
  ] as Stroke[],
}

const S = {
  width: 4,
  strokes: [
    [
      [3, 0],
      [1, 0],
      [0, 1],
      [0, 2],
      [1, 3],
      [2, 3],
      [3, 4],
      [3, 5],
      [2, 6],
      [0, 6],
    ],
  ] as Stroke[],
}

const WORD = [L, A, T, E, S, T]

const LEFTS = WORD.map((_, i) => {
  const lettersBefore = WORD.slice(0, i)
  const widthBefore = lettersBefore.reduce((sum, { width }) => sum + width + GAP, 0)

  return NEON.x + widthBefore
})

const DOTS: Dot[][] = WORD.map(({ strokes }, i) =>
  strokes
    .flatMap((stroke) => trace(stroke))
    .map(([x, y]) => [(LEFTS[i] ?? 0) + x, NEON.y + y] as const),
)

const isPanelSeam = (x: number, y: number) => y === DEN.ceiling + 30 || x % 28 === 0

let tubes: Tube[] | undefined

export function drawLatestSign(ctx: Ctx, clock: number): void {
  tubes ??= DOTS.map((dots) => makeTube(dots, NEON.color, 0.7, isPanelSeam))
  drawFrame(ctx)

  tubes.forEach((tube, i) => {
    for (const [x, y] of DOTS[i] ?? []) {
      fillRect(ctx, '#2c5a4c', x, y, 1, 1)
    }

    let power: number

    if (i === WEAK.letter && isDropped(clock)) {
      power = 0.08
    } else {
      power = 0.95 + Math.sin(clock * 47) * 0.04
    }

    drawTube(ctx, tube, power)
  })
}

export const neonPower = (clock: number) => (isDropped(clock) ? 0.8 : 1)

function isDropped(clock: number): boolean {
  const phase = clock % WEAK.period

  return WEAK.drops.some((at) => phase > at && phase < at + WEAK.length)
}

function drawFrame(ctx: Ctx): void {
  const { x, y, width } = NEON

  const chainOffsets = [2, width - 3]

  for (const dx of chainOffsets) {
    fillRect(ctx, '#20282e', x + dx, DEN.ceiling, 1, y - DEN.ceiling + HEIGHT + 1)
  }

  const railRows = [-2, HEIGHT + 1]

  for (const dy of railRows) {
    fillRect(ctx, '#20282e', x - 1, y + dy, width + 2, 1)
  }

  for (const left of LEFTS) {
    fillRect(ctx, '#0c1012', left, y - 1, 1, 1)
    fillRect(ctx, '#0c1012', left + 2, y + HEIGHT, 2, 1)
  }

  fillRect(ctx, '#39444c', x + width + 2, DEN.ceiling, BOX.width, BOX.height)
  fillRect(ctx, '#5a6872', x + width + 2, DEN.ceiling, BOX.width, 1)

  fillRect(
    ctx,
    '#0c1012',
    x + width + 3,
    DEN.ceiling + BOX.height,
    1,
    y + HEIGHT + 2 - DEN.ceiling - BOX.height,
  )
}
