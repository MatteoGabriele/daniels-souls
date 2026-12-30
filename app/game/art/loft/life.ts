import { drawFans } from './fanLife'
import { drawKitchenLife } from './kitchen/life'
import { BULBS, MAIN_FAN, TANK } from './layout'
import { drawLeak } from './leak'
import { drawBulbs, drawFanLight, drawFloorShine, drawTubes } from './lightLife'
import { LIVING } from './living/layout'
import { drawHomeLife } from './living/life'
import { drawTankLife } from './tankLife'
import { drawValveLife } from './valveLife'
import { TAPS } from '../../catTap'
import { isTankEmpty } from '../../crabTank'
import type { World } from '../../world'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

export function drawLoftLife(ctx: Ctx, world: World): void {
  const { clock, tankGlass } = world
  const left = world.cameraX - 40
  const right = world.cameraX + viewport.width + 40
  const anger = isTankEmpty(world) ? 0 : tankGlass.taps / TAPS

  drawFans(ctx, world, left, right)

  if (left < LIVING.right && right > LIVING.left) {
    drawHomeLife(ctx, clock)
  }

  if (left < TANK.right + 80 && right > TANK.left - 80) {
    drawTankLife(ctx, world)
    drawFloorShine(ctx, clock, anger)
  }

  if (left < TANK.right) {
    drawLeak(ctx, clock)
  }

  if (left < BULBS.right && right > TANK.right) {
    drawKitchenLife(ctx, clock)
  }

  if (right > BULBS.left && left < BULBS.right) {
    drawBulbs(ctx, clock, left, right)
  }

  if (right > MAIN_FAN.x - 60) {
    drawValveLife(ctx, world)
    drawFanLight(ctx, world)
  }

  drawTubes(ctx, clock)
}
