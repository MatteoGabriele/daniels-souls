import { addGlow, fillRect } from '#engine/pixel'
import { sewerHatch } from '../../level'
import type { World } from '../../world'
import { drawDrip } from '../details/drip'
import { drawDraught } from '../draught'
import { drawHatchLamp } from '../hatch'
import { drawOutlinedRat } from '../rat'
import { drawWater, GUTTER_FLOOR } from './gutter'
import { FLOOR, LEAKS, LEFT, PIPE_BOTTOM, ROOF, SPY } from './layout'

type Ctx = CanvasRenderingContext2D

const WATER = '#8ab8b0'
const RAT = { period: 17, speed: 58, from: LEFT + 300 }

export function drawSewerLife(ctx: Ctx, world: World): void {
  const { clock } = world

  drawWater(ctx, clock)
  drawHatchLamp(ctx, sewerHatch)
  drawSpyLight(ctx, clock)

  LEAKS.forEach((x, i) =>
    drawDrip(
      ctx,
      { x: x + 1, from: PIPE_BOTTOM, to: FLOOR, period: 2.3 + i * 0.8, color: WATER },
      clock + i,
    ),
  )

  drawDrip(
    ctx,
    { x: LEFT + 100, from: ROOF + 1, to: FLOOR + 6, period: 4.3, color: WATER },
    clock + 2,
  )

  drawGutterRat(ctx, clock)
  drawDraught(ctx, world)
}

function drawSpyLight(ctx: Ctx, clock: number): void {
  if (clock % 1.4 > 0.7) {
    return
  }

  fillRect(ctx, '#ff4a3a', SPY.x + 1, SPY.y + 2, 1, 1)
  addGlow(ctx, 'rgba(255,60,40,.5)', SPY.x + 1, SPY.y + 2, 4)
}

function drawGutterRat(ctx: Ctx, clock: number): void {
  const x = RAT.from - (clock % RAT.period) * RAT.speed

  if (x < LEFT) {
    return
  }

  ctx.save()
  ctx.beginPath()
  ctx.rect(LEFT, FLOOR, RAT.from - LEFT - 6, GUTTER_FLOOR - FLOOR)
  ctx.clip()
  drawOutlinedRat(ctx, { x, floor: GUTTER_FLOOR, facing: -1, running: true, clock })
  ctx.restore()
}
