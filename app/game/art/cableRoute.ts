import { addGlow, fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { CAVE_MOUTH_COL, floorY, SHAFT_COL, trapdoor } from '../level'
import { drawCable } from './cable'
import { DC_FRONT } from './dataCenterFront'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

interface Point {
  x: number
  y: number
}

interface Segment {
  from: Point
  to: Point
  sag: number
}

const FLOOR = (ROWS - 2) * TILE
const PULSE_GAP = 56
const PULSE_SPEED = 42
const MOUTH = { x: CAVE_MOUTH_COL * TILE + 8, y: 90 }
const DC_WALL = { x: DC_FRONT.left + 1, y: DC_FRONT.top + 8 }
export const CABLE_START = { x: 2844, y: FLOOR - 2 }
export const HATCH_EDGE = { x: trapdoor.x - 4, y: FLOOR - 2 }

const poleAt = (x: number, height: number): Point => ({
  x,
  y: floorY(Math.floor(x / TILE)) - height,
})

export const POLES: Point[] = [
  poleAt(4424, 66),
  poleAt(4600, 70),
  poleAt(4678, 104),
  poleAt(4800, 110),
]

const shaftX = (SHAFT_COL + 2) * TILE - 4

const run = (points: Point[], sag = 0): Segment[] =>
  points.slice(1).map((to, i) => ({ from: points[i] ?? to, to, sag }))

const POLE_HOOKS = POLES.map((pole) => ({ x: pole.x, y: pole.y + 3 }))

const SEGMENTS: Segment[] = [
  ...run([CABLE_START, HATCH_EDGE]),
  ...run([
    { x: shaftX, y: 0 },
    { x: shaftX, y: 72 },
    { x: 238 * TILE, y: 72 },
  ]),
  ...run(
    [
      { x: 238 * TILE, y: 72 },
      { x: 3976, y: 76 },
      { x: 259 * TILE, y: 88 },
    ],
    10,
  ),
  ...run([{ x: 259 * TILE, y: 88 }, MOUTH]),
  ...run([MOUTH, ...POLE_HOOKS, DC_WALL], 10),
]

function sample(segment: Segment): Point[] {
  const { from, to, sag } = segment
  const steps = Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y)))

  const points = Array.from({ length: steps }, (_, i) => {
    const t = i / steps

    return {
      x: Math.round(from.x + (to.x - from.x) * t),
      y: Math.round(from.y + (to.y - from.y) * t + Math.sin(t * Math.PI) * sag),
    }
  })

  return points
}

const PATH: Point[] = SEGMENTS.flatMap(sample)

export function drawCableRoute(ctx: Ctx): void {
  for (const segment of SEGMENTS) {
    drawCable(ctx, segment.from, segment.to, segment.sag)
  }
}

export function drawCablePulses(ctx: Ctx, clock: number, viewX: number): void {
  const offset = (clock * PULSE_SPEED) % PULSE_GAP

  for (let i = offset; i < PATH.length; i += PULSE_GAP) {
    const point = PATH[Math.floor(i)]

    if (!point || point.x < viewX - 8 || point.x > viewX + viewport.width + 8) {
      continue
    }

    const trail = PATH[Math.max(0, Math.floor(i) - 3)] ?? point

    fillRect(ctx, '#1a8a4a', trail.x, trail.y, 1, 1)
    fillRect(ctx, '#7affb0', point.x, point.y, 1, 1)
    addGlow(ctx, 'rgba(60,255,140,.45)', point.x, point.y, 4, 0.8)
  }
}
