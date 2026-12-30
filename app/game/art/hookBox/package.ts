import { clamp } from '#engine/math'
import type { Point } from '../../level'
import { HOOK_BOX } from '../../restlessBox'
import { BOARDS, edgeOf, speck, type Part, type Spot, type Tone } from '../carton/faces'
import { drawCarton, renderParts, shadeCarton, type CartonImage } from '../carton/render'
import { printWord } from './print'

type Ctx = CanvasRenderingContext2D

const SIZE = { ...HOOK_BOX, depth: 0 }
const WORDS = ['LEFT', 'HOOK']
const NAME = WORDS.map(printWord)
const BOARD = BOARDS[0] ?? []
const TISSUE = ['#5a0c18', '#7c1420', '#a02830', '#c8483c', '#e8705a']
const SHADE = 'rgba(38,14,34,.06)'
const STAMP = ['#38261c']

const TILTS = { step: Math.PI / 120, most: 16 }

const tilts = Array.from({ length: TILTS.most * 2 + 1 }, (_, i) => (i - TILTS.most) * TILTS.step)
let closed: CartonImage[] | undefined
let open: CartonImage | undefined

export function drawPackage(ctx: Ctx, { x, y }: Point, angle: number): void {
  closed ??= tilts.map((tilt) => {
    const box = body(boxPaint)
    const image = renderParts([box], SIZE, tilt)

    return shadeCarton(image, SHADE)
  })

  const image = closed[clamp(Math.round(angle / TILTS.step) + TILTS.most, 0, TILTS.most * 2)]

  if (image) {
    drawCarton(ctx, image, x, y)
  }
}

export function drawOpenPackage(ctx: Ctx, { x, y }: Point): void {
  open ??= shadeCarton(renderParts([body(boxPaint), ...PAPER, ...FLAPS], SIZE), SHADE)
  drawCarton(ctx, open, x, y)
}

const body = (paint: Part['paint']): Part => ({
  at: [0, 0, SIZE.depth / 2],
  size: [SIZE.width, SIZE.height, SIZE.depth],
  paint,
})

function boardTone(spot: Spot): Tone {
  const { u, v, width, height } = spot
  const isCorner = (u < 1 || u >= width - 1) && (v < 2 || v >= height - 2)

  const fleck = speck(spot, 3) > 0.955 ? -0.45 : 0
  const cornerShade = isCorner ? -0.7 : 0

  return {
    ramp: BOARD,
    shift: edgeOf(spot) + fleck + cornerShade,
  }
}

function isName(spot: Spot): boolean {
  return NAME.some((word, line) => word.isInk(spot, 3, 1 + line * 6))
}

const stampTone = (spot: Spot): Tone | null => (isName(spot) ? { ramp: STAMP, shift: 0 } : null)

const boxPaint: Part['paint'] = (spot) => stampTone(spot) ?? boardTone(spot)
const flapPaint: Part['paint'] = (spot) => ({ ramp: BOARD, shift: spot.v < 1 ? 1 : -0.4 })
const paperPaint: Part['paint'] = (spot) => ({ ramp: TISSUE, shift: speck(spot, 5) * 1.6 - 2 })

const flat = (
  left: number,
  rise: number,
  width: number,
  height: number,
  z: number,
  paint: Part['paint'],
): Part => ({
  at: [left + (width - SIZE.width) / 2, -SIZE.height / 2 - rise + height / 2, z],
  size: [width, height, 0],
  paint,
})

const BEHIND = 0.02

const PAPER_FOLDS = [
  [2, 1, 3],
  [5, 2, 4],
  [9, 1, 3],
  [12, 2, 2],
  [14, 1, 4],
]

const PAPER = PAPER_FOLDS.map(([left = 0, rise = 0, width = 0]) =>
  flat(left, rise, width, rise, BEHIND, paperPaint),
)

const FLAPS = [
  flat(1, 5, SIZE.width - 2, 5, BEHIND * 2, flapPaint),
  flat(-2, 0, 2, 1, 0, flapPaint),
  flat(-4, -1, 2, 1, 0, flapPaint),
  flat(SIZE.width, 0, 2, 1, 0, flapPaint),
  flat(SIZE.width + 2, -1, 2, 1, 0, flapPaint),
]
