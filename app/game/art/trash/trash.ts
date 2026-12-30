import { tippedCan, warningCan } from '../../level'
import { isHidden, ratsOf } from '../../trashRats'
import type { World } from '../../world'
import { drawMatteoAtCan } from '../matteo'
import { drawOutlinedRat } from '../rat'
import { CAN_HEIGHT, drawBag, drawCanFront, drawCanInside, drawLid, MOUTH_DEPTH } from './can'
import { drawRatEyes, drawSpill, drawTippedCan } from './spill'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

const FLOOR = warningCan.y
const RIM = FLOOR - CAN_HEIGHT
const SHUT = RIM + MOUTH_DEPTH + 1
const FULL_X = warningCan.x + 23
const LAST_X = warningCan.x + 38
const CLOSED = [warningCan.x, LAST_X]
const RANGE = { left: tippedCan.x - 45, right: LAST_X + 10 }

export function drawTrash(ctx: Ctx, world: World, viewX: number): void {
  if (RANGE.right < viewX || RANGE.left > viewX + viewport.width) {
    return
  }

  drawMatteoAtCan(ctx, world)
  drawCanInside(ctx, FULL_X, FLOOR)
  drawBag(ctx, FULL_X, RIM + MOUTH_DEPTH + 1)
  drawCanFront(ctx, FULL_X, FLOOR)

  for (const x of CLOSED) {
    drawCanFront(ctx, x, FLOOR)
    drawLid(ctx, x, SHUT)
  }

  drawRatFeast(ctx, world)
}

function drawRatFeast(ctx: Ctx, world: World): void {
  const { clock } = world
  const trashRats = ratsOf(world)

  drawSpill(ctx)

  const isRatFree = trashRats.every(isHidden)

  if (isRatFree) {
    drawRatEyes(ctx, clock)
  }

  for (const rat of trashRats) {
    if (!isHidden(rat)) {
      drawOutlinedRat(ctx, { ...rat, floor: FLOOR, clock })
    }
  }

  drawTippedCan(ctx)
}
