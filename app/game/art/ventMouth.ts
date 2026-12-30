import { fillRect } from '#engine/pixel'
import type { Point } from '../level'
import { VENT_SIZE } from '../vent'
import { drawWeb } from './webs'

type Ctx = CanvasRenderingContext2D

const RIM = { lit: '#8a94a4', body: '#5c6472', shade: '#343a46', hole: '#12151b' }

const DEPTH = [
  { ceiling: '#1c2129', wall: '#2c333e', floor: '#4a5362' },
  { ceiling: '#10141a', wall: '#1a1f27', floor: '#2c333e' },
  { ceiling: '#080a0e', wall: '#0d1015', floor: '#161a21' },
]

const DARK = '#020304'
const { width, height } = VENT_SIZE

export function drawVentMouth(ctx: Ctx, { x, y }: Point, side: number): void {
  const top = y - height

  drawInside(ctx, x, top)

  let webX: number

  if (side > 0) {
    webX = x + width - 2
  } else {
    webX = x + 1
  }

  drawWeb(ctx, { x: webX, y: top + 1, side: -side, down: 1, size: 4 })
  drawRim(ctx, x, top)
}

function drawInside(ctx: Ctx, x: number, top: number): void {
  DEPTH.forEach(({ ceiling, wall, floor }, i) => {
    const inset = i + 1
    const innerWidth = width - inset * 2

    fillRect(ctx, wall, x + inset, top + inset, innerWidth, height - inset * 2)
    fillRect(ctx, ceiling, x + inset, top + inset, innerWidth, 1)
    fillRect(ctx, floor, x + inset, top + height - 1 - inset, innerWidth, 1)
  })

  const inset = DEPTH.length + 1

  fillRect(ctx, DARK, x + inset, top + inset, width - inset * 2, height - inset * 2)
}

function drawRim(ctx: Ctx, x: number, top: number): void {
  const bottom = top + height - 1
  const right = x + width - 1

  fillRect(ctx, RIM.body, x, top, 1, height)
  fillRect(ctx, RIM.shade, right, top, 1, height)
  fillRect(ctx, RIM.lit, x, top, width, 1)
  fillRect(ctx, RIM.body, x, bottom, width, 1)

  const holeColumns = [x, right]

  for (const holeX of holeColumns) {
    const holeRows = [top + 2, bottom - 2]

    for (const holeY of holeRows) {
      fillRect(ctx, RIM.hole, holeX, holeY, 1, 1)
    }
  }
}
