import { fillRect } from '#engine/pixel'
import type { World } from '../../world'
import { bakeTechnicians, type TechnicianArt } from '../serverRoom/technicianArt'
import { drawCore } from './core'
import { drawCrew } from './crew'
import { bakeFarWall, drawFarWall } from './farWall'
import { bakePods, drawPods, type PodArt } from './pods'
import { bakeRackRows, drawBeacons, drawRackRow, type RackRow } from './racks'
import { HALL, type HallScene } from './view'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

export interface DataHall {
  wall: HTMLCanvasElement
  racks: { near: RackRow; far: RackRow }
  pods: PodArt
  technicians: TechnicianArt
}

const HAZE = { far: 'rgba(30,60,84,.16)', near: 'rgba(16,30,46,.2)' }

export function bakeDataHall(): DataHall {
  return {
    wall: bakeFarWall(),
    racks: bakeRackRows(),
    pods: bakePods(),
    technicians: bakeTechnicians(),
  }
}

export function drawDataHall(ctx: Ctx, art: DataHall, world: World, viewX: number): void {
  if (viewX + viewport.width < HALL.left || viewX > HALL.right) {
    return
  }

  const scene: HallScene = {
    eye: viewX + viewport.width / 2,
    clock: world.clock,
    unplug: world.unplug,
    alarm: world.gatesClosed,
  }

  ctx.save()
  ctx.beginPath()
  ctx.rect(HALL.left, HALL.top, HALL.right - HALL.left, HALL.bottom - HALL.top)
  ctx.clip()
  drawFarWall(ctx, art.wall, scene)
  drawCore(ctx, scene)
  drawRackRow(ctx, art.racks.far, scene)
  fillRect(ctx, HAZE.far, viewX, HALL.top, viewport.width, HALL.bottom - HALL.top)
  drawPods(ctx, art.pods, scene)
  drawCrew(ctx, art.technicians, scene)
  fillRect(ctx, HAZE.near, viewX, HALL.top, viewport.width, HALL.bottom - HALL.top)
  drawRackRow(ctx, art.racks.near, scene)
  drawBeacons(ctx, art.racks.near, scene)
  ctx.restore()
}
