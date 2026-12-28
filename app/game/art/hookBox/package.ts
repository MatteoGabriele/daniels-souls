import type { Carton } from '../carton/carton'
import { BOARDS, edgeOf, isWithin, speck, TAPE, type Part, type Spot, type Tone } from '../carton/faces'
import { drawCarton, renderCarton, renderParts, shadeCarton, type CartonImage } from '../carton/render'
import { printWord } from './print'

type Ctx = CanvasRenderingContext2D

const SIZE = { width: 20, height: 13, depth: 0 }
const NAME = ['left', 'hook'].map(printWord)
const BOARD = BOARDS[2] ?? []
const TISSUE = ['#5a0c18', '#7c1420', '#a02830', '#c8483c', '#e8705a']
const SHADE = 'rgba(38,14,34,.48)'
const STAMP = ['#38261c']

let closed: CartonImage | undefined
let open: CartonImage | undefined

interface Neighbour {
  carton: Carton
  left: number
  rise: number
}

const NEIGHBOURS: Neighbour[] = [
  { carton: { width: 15, height: 10, depth: 0, seed: 31, wear: 'battered', label: 'slip' }, left: 22, rise: 0 },
  { carton: { width: 10, height: 8, depth: 0, seed: 7, wear: 'clean', label: 'none' }, left: 24, rise: 10 },
]
let neighbours: CartonImage[] | undefined

export const HOOK_BOX = SIZE

export function drawPackage(ctx: Ctx, x: number, bottom: number, isOpen: boolean, jolt: number): void {
  closed ??= shadeCarton(renderParts([body(closedPaint)], SIZE), SHADE)
  open ??= shadeCarton(renderParts([body(openPaint), ...PAPER, ...FLAPS], SIZE), SHADE)
  neighbours ??= NEIGHBOURS.map(({ carton }) => shadeCarton(renderCarton(carton), SHADE))
  neighbours.forEach((image, i) => {
    const place = NEIGHBOURS[i]
    if (place) drawCarton(ctx, image, x - SIZE.width / 2 + place.left + place.carton.width / 2, bottom - place.rise - place.carton.height / 2)
  })
  drawCarton(ctx, isOpen ? open : closed, x + jolt, bottom - jolt - SIZE.height / 2)
}

const body = (paint: Part['paint']): Part => ({ at: [0, 0, SIZE.depth / 2], size: [SIZE.width, SIZE.height, SIZE.depth], paint })

function boardTone(spot: Spot): Tone {
  const { u, v, width, height } = spot
  const isCorner = (u < 1 || u >= width - 1) && (v < 2 || v >= height - 2)
  return { ramp: BOARD, shift: edgeOf(spot) + (speck(spot, 3) > 0.955 ? -0.45 : 0) + (isCorner ? -0.7 : 0) }
}

const isName = (spot: Spot) => NAME.some((word, line) => word.isInk(spot, 2, 1 + line * 6))

const stampTone = (spot: Spot): Tone | null => (isName(spot) ? { ramp: STAMP, shift: 0 } : null)

const tapeTone = (spot: Spot): Tone | null => (isWithin(spot, Math.floor(spot.width / 2) - 1, 0, 3, 1) ? { ramp: TAPE, shift: -0.3 } : null)

const openPaint: Part['paint'] = (spot) => stampTone(spot) ?? boardTone(spot)
const closedPaint: Part['paint'] = (spot) => tapeTone(spot) ?? openPaint(spot)
const flapPaint: Part['paint'] = (spot) => ({ ramp: BOARD, shift: spot.v < 1 ? 1 : -0.4 })
const paperPaint: Part['paint'] = (spot) => ({ ramp: TISSUE, shift: speck(spot, 5) * 1.6 - 2 })

const flat = (left: number, rise: number, width: number, height: number, z: number, paint: Part['paint']): Part => ({
  at: [left + (width - SIZE.width) / 2, -SIZE.height / 2 - rise + height / 2, z], size: [width, height, 0], paint,
})

const BEHIND = 0.02
const PAPER = [[2, 1, 3], [5, 2, 4], [9, 1, 3], [12, 2, 2], [14, 1, 4]].map(([left = 0, rise = 0, width = 0]) => flat(left, rise, width, rise, BEHIND, paperPaint))
const FLAPS = [
  flat(1, 5, SIZE.width - 2, 5, BEHIND * 2, flapPaint),
  flat(-2, 0, 2, 1, 0, flapPaint),
  flat(-4, -1, 2, 1, 0, flapPaint),
  flat(SIZE.width, 0, 2, 1, 0, flapPaint),
  flat(SIZE.width + 2, -1, 2, 1, 0, flapPaint),
]
