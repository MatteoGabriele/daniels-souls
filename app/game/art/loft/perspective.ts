import { fillRect, mixColor } from '../../pixel'
import { COLUMN_WIDTH, COLUMNS, EYE_Y, ROOM } from './layout'

type Ctx = CanvasRenderingContext2D

export interface Spot {
  x: number
  y: number
}

export interface Box {
  x: number
  top: number
  width: number
  bottom: number
  depth: number
}

interface BoxTones {
  front: string
  side: string
  lid: string
}

const EDGES = [ROOM.left, ...COLUMNS.map((x) => x + COLUMN_WIDTH / 2), ROOM.right]
const SHADE_BANDS = 4

export const BAYS = EDGES.slice(1).map((right, i) => ({ left: EDGES[i] ?? ROOM.left, right }))

export function vanishingX(x: number): number {
  const bay = BAYS.find(({ right }) => x < right) ?? { left: ROOM.left, right: ROOM.right }
  return (bay.left + bay.right) / 2
}

export function recede({ x, y }: Spot, depth: number, vanish: number): Spot {
  return { x: x + (vanish - x) * depth, y: y + (EYE_Y - y) * depth }
}

export const depthBetween = (nearFloor: number, farFloor: number) => 1 - (farFloor - EYE_Y) / (nearFloor - EYE_Y)

export function fillShape(ctx: Ctx, points: Spot[], color: string, endColor = color): void {
  const top = Math.min(...points.map(({ y }) => y))
  const bottom = Math.max(...points.map(({ y }) => y))
  for (let y = Math.round(top); y < Math.round(bottom); y++) {
    const crossings = points.flatMap((from, i) => {
      const to = points[(i + 1) % points.length] ?? from
      const line = y + 0.5
      if (from.y > line === to.y > line) return []
      return [from.x + ((line - from.y) / (to.y - from.y)) * (to.x - from.x)]
    }).sort((a, b) => a - b)
    const [left, right] = [Math.round(crossings[0] ?? 0), Math.round(crossings.at(-1) ?? 0)]
    const share = Math.floor(((y - top) / Math.max(1, bottom - top)) * SHADE_BANDS) / (SHADE_BANDS - 1)
    if (right > left) fillRect(ctx, color === endColor ? color : mixColor(color, endColor, share), left, y, right - left, 1)
  }
}

export function drawLine(ctx: Ctx, from: Spot, to: Spot, color: string): void {
  const steps = Math.max(1, Math.ceil(Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y))))
  for (let i = 0; i <= steps; i++) fillRect(ctx, color, from.x + ((to.x - from.x) * i) / steps, from.y + ((to.y - from.y) * i) / steps, 1, 1)
}

export function drawBox(ctx: Ctx, box: Box, { front, side, lid }: BoxTones): void {
  const { x, top, width, bottom, depth } = box
  const vanish = vanishingX(x + width / 2)
  const back = (px: number, py: number) => recede({ x: px, y: py }, depth, vanish)
  const right = x + width
  if (x > vanish) fillShape(ctx, [{ x, y: top }, back(x, top), back(x, bottom), { x, y: bottom }], side, mixColor(side, '#05080e', 0.35))
  if (right < vanish) fillShape(ctx, [{ x: right, y: top }, back(right, top), back(right, bottom), { x: right, y: bottom }], side, mixColor(side, '#05080e', 0.35))
  if (top > EYE_Y) fillShape(ctx, [{ x, y: top }, back(x, top), back(right, top), { x: right, y: top }], mixColor(lid, front, 0.35), lid)
  if (bottom < EYE_Y) fillShape(ctx, [{ x, y: bottom }, back(x, bottom), back(right, bottom), { x: right, y: bottom }], mixColor(side, '#05080e', 0.5))
  for (let y = Math.round(top); y < Math.round(bottom); y++) fillRect(ctx, mixColor(front, side, Math.floor(((y - top) / (bottom - top)) * SHADE_BANDS) * 0.13), x, y, width, 1)
  fillRect(ctx, mixColor(lid, '#ffffff', 0.25), x, top, width, 1)
}

export function drawFloorShadow(ctx: Ctx, { x, width, bottom, depth }: Omit<Box, 'top'>, spread = 6): void {
  const vanish = vanishingX(x + width / 2)
  for (const [grow, alpha] of [[spread, 0.16], [spread / 2, 0.2], [1, 0.3]] as const) {
    const near = bottom + grow / 3
    const far = depth + grow / 200
    fillShape(ctx, [{ x: x - grow, y: near }, recede({ x: x - grow, y: near }, far, vanish), recede({ x: x + width + grow, y: near }, far, vanish), { x: x + width + grow, y: near }], `rgba(4,8,16,${alpha})`)
  }
}
