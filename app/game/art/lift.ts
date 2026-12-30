import { addGlow, fillRect } from '#engine/pixel'
import { archiveLift, liftSpot, type Point } from '../level'
import { liftArriving, liftLeaving } from '../liftDoors'
import type { World } from '../world'
import { bakeLift, DIAL_RISE, DOOR, FRONT, LAMP_RISE, type LiftSprites } from './liftFront'

type Ctx = CanvasRenderingContext2D

interface LiftState {
  opening: number
  isLit: boolean
  needle: -1 | 1
}

let sprites: LiftSprites | undefined

export function drawLift(ctx: Ctx, world: World): void {
  const arriving = liftArriving(world)

  drawFront(ctx, liftSpot, { opening: liftLeaving(world), isLit: true, needle: 1 })
  drawFront(ctx, archiveLift, { opening: arriving, isLit: arriving > 0, needle: -1 })
}

function drawFront(ctx: Ctx, { x, y }: Point, { opening, isLit, needle }: LiftState): void {
  sprites ??= bakeLift()

  const { frame, doors } = isLit ? sprites.lit : sprites.dark
  const left = x - DOOR.half
  const top = y - DOOR.height

  if (opening > 0) {
    ctx.drawImage(sprites.cabin, left, top)
  }

  const slide = Math.round(DOOR.half * opening)

  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, DOOR.half * 2, DOOR.height)
  ctx.clip()
  ctx.drawImage(doors[0], left - slide, top)
  ctx.drawImage(doors[1], x + slide, top)
  ctx.restore()
  ctx.drawImage(frame, x - FRONT.width / 2, y - FRONT.height)
  drawNeedle(ctx, x, y - DIAL_RISE, needle)

  const buttonHeight = needle > 0 ? 17 : 14

  drawButton(ctx, x + 22, y - buttonHeight, isLit)

  if (isLit) {
    drawLampLight(ctx, x, y, opening)
  }
}

function drawNeedle(ctx: Ctx, x: number, y: number, side: -1 | 1): void {
  for (let i = 0; i < 5; i++) {
    fillRect(ctx, '#a02832', x + side * i, y - Math.round(i * 0.6), 1, 1)
  }
}

function drawButton(ctx: Ctx, x: number, y: number, isLit: boolean): void {
  const lampColor = isLit ? '#7affb4' : '#d0402e'

  fillRect(ctx, lampColor, x, y, 2, 2)

  const lampGlow = isLit ? 'rgba(60,255,140,.45)' : 'rgba(255,70,50,.4)'

  addGlow(ctx, lampGlow, x + 1, y + 1, 6, 0.7)
}

function drawLampLight(ctx: Ctx, x: number, y: number, opening: number): void {
  addGlow(ctx, 'rgba(255,205,120,.45)', x, y - LAMP_RISE + 1, 12, 0.45)

  addGlow(
    ctx,
    'rgba(255,200,110,.35)',
    x,
    y - 14,
    18 + Math.round(opening * 4) * 2,
    0.3 + opening * 0.2,
  )
}
