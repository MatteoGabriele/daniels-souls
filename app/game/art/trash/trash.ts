import { VIEW_WIDTH } from '../../constants'
import { tippedCan, warningCan } from '../../level'
import { warningSpot } from '../../matteoWarning'
import { isHidden } from '../../trashRats'
import type { World } from '../../world'
import { drawMatteo, MATTEO_HEIGHT } from '../matteo'
import { drawOutlinedRat } from '../rat'
import { CAN_HEIGHT, drawBag, drawCanFront, drawCanInside, drawLid, MOUTH_DEPTH } from './can'
import { drawRatEyes, drawSpill, drawTippedCan } from './spill'

type Ctx = CanvasRenderingContext2D

const FLOOR = warningCan.y
const RIM = FLOOR - CAN_HEIGHT
const SHUT = RIM + MOUTH_DEPTH + 1
const FULL_X = warningCan.x - 16
const CLOSED_X = warningCan.x + 16
const RANGE = { left: tippedCan.x - 45, right: CLOSED_X + 10 }

export function drawTrash(ctx: Ctx, world: World, viewX: number): void {
  if (RANGE.right < viewX || RANGE.left > viewX + VIEW_WIDTH) return
  drawCanInside(ctx, FULL_X, FLOOR)
  drawBag(ctx, FULL_X, RIM + MOUTH_DEPTH + 1)
  drawCanFront(ctx, FULL_X, FLOOR)
  drawCanFront(ctx, CLOSED_X, FLOOR)
  drawLid(ctx, CLOSED_X, SHUT)
  drawHideout(ctx, world)
  drawRatFeast(ctx, world)
}

function drawHideout(ctx: Ctx, world: World): void {
  const { x } = warningCan
  const spot = warningSpot(world)
  drawCanInside(ctx, x, FLOOR)
  if (spot) {
    ctx.save()
    ctx.beginPath()
    ctx.rect(x - 20, RIM - 40, 40, 41 + MOUTH_DEPTH)
    ctx.clip()
    drawMatteo(ctx, world, spot)
    ctx.restore()
  }
  drawCanFront(ctx, x, FLOOR)
  drawLid(ctx, x, spot ? Math.min(SHUT, Math.round(spot.y) - MATTEO_HEIGHT + 2) : SHUT)
}

function drawRatFeast(ctx: Ctx, { trashRats, clock }: World): void {
  drawSpill(ctx)
  if (trashRats.every(isHidden)) drawRatEyes(ctx, clock)
  for (const rat of trashRats) if (!isHidden(rat)) drawOutlinedRat(ctx, { ...rat, floor: FLOOR, clock })
  drawTippedCan(ctx)
}
