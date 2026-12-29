import { waterAt } from '../flood'
import { loftHatch } from '../level'
import { fillRect } from '../pixel'
import type { World } from '../world'
import { drawCrabPieces } from './crabWater'
import { ROOM } from './loft/layout'
import { drawFlyingShoe } from './relics'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

const STEP = 2
const FRONT_DEPTH = 5
const FOAM_HEIGHT = 7
const FLOOR = loftHatch.y

export function drawCrabEnd(ctx: Ctx, world: World, left: number): void {
  const { end } = world.tankGlass
  if (!end) return
  drawCrabPieces(ctx, end)
  if (end.shoe && end.landedAt === null) drawFlyingShoe(ctx, end.shoe)
  const from = Math.max(ROOM.left, left - (left % STEP))
  const to = Math.min(ROOM.right, left + viewport.width + STEP)
  for (let x = from; x < to; x += STEP) drawColumn(ctx, x, waterAt(end.flood, x), end.time)
}

function drawColumn(ctx: Ctx, x: number, height: number, time: number): void {
  if (height < 0.9) return
  const top = Math.round(FLOOR - height + Math.sin(x * 0.24 + time * 9) * Math.min(1, height / 5))
  const bottom = FLOOR + Math.min(FRONT_DEPTH, Math.round(height))
  const isFoam = height > FOAM_HEIGHT
  fillRect(ctx, 'rgba(58,158,184,.62)', x, top, STEP, bottom - top)
  if (bottom - top > 5) fillRect(ctx, 'rgba(20,78,106,.42)', x, top + 5, STEP, bottom - top - 5)
  fillRect(ctx, isFoam ? '#f0ffff' : '#8ae0e6', x, top, STEP, isFoam ? 2 : 1)
}
