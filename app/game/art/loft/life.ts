import { TAPS } from '../../catTap'
import { VIEW_WIDTH } from '../../constants'
import { isTankEmpty } from '../../crabTank'
import type { World } from '../../world'
import { drawPortBoard } from './board'
import { drawCampLife } from './deskLife'
import { drawFans } from './fanLife'
import { BULBS, MAIN_FAN, RACK, TANK } from './layout'
import { drawBulbs, drawChannel, drawFanLight, drawFloorShine, drawTubes } from './lightLife'
import { drawTankLife } from './tankLife'
import { drawValveLife } from './valveLife'

type Ctx = CanvasRenderingContext2D

export function drawLoftLife(ctx: Ctx, world: World): void {
  const { clock, tankGlass } = world
  const left = world.cameraX - 40
  const right = world.cameraX + VIEW_WIDTH + 40
  const anger = isTankEmpty(world) ? 0 : tankGlass.taps / TAPS
  drawFans(ctx, world, left, right)
  if (left < RACK.x + 60) {
    drawPortBoard(ctx, clock)
    drawCampLife(ctx, clock)
  }
  if (left < TANK.right + 80 && right > TANK.left - 80) {
    drawTankLife(ctx, world)
    drawFloorShine(ctx, clock, anger)
  }
  drawChannel(ctx, clock, left, right, anger)
  if (right > BULBS.left && left < BULBS.right) drawBulbs(ctx, clock, left, right)
  if (right > MAIN_FAN.x - 60) {
    drawValveLife(ctx, world)
    drawFanLight(ctx, world)
  }
  drawTubes(ctx, clock)
}
