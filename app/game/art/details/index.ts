import { areaAt, type Area } from '../../level'
import type { World } from '../../world'
import { drawArchiveDetailLife, drawArchiveDetails, drawArchiveFloor } from './archive'
import { drawDataCenterDetailLife, drawDataCenterDetails, drawDataCenterFloor } from './dataCenter'
import { drawForgeDetailLife, drawForgeDetails, drawForgeFloor } from './forge'
import { drawOfficeDetailLife, drawOfficeDetails, drawOfficeFloor } from './office'
import { drawPeaksDetails, drawPeaksLife } from './peaks'
import { drawQuenchDetails, drawQuenchFloor, drawQuenchLife } from './quench'
import { drawServerDetails, drawServerFloor, drawServerLife } from './servers'
import { drawSewerLife } from '../sewer/life'
import { drawWatchRoomLife } from '../watchRoom/life'
import { drawYardDetails, drawYardLife } from './yard'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

export function drawWallDetails(ctx: Ctx): void {
  drawYardDetails(ctx)
  drawOfficeDetails(ctx)
  drawServerDetails(ctx)
  drawForgeDetails(ctx)
  drawQuenchDetails(ctx)
  drawDataCenterDetails(ctx)
  drawArchiveDetails(ctx)
}

export function drawFloorDetails(ctx: Ctx): void {
  drawOfficeFloor(ctx)
  drawServerFloor(ctx)
  drawForgeFloor(ctx)
  drawQuenchFloor(ctx)
  drawPeaksDetails(ctx)
  drawDataCenterFloor(ctx)
  drawArchiveFloor(ctx)
}

export function drawDetailLife(ctx: Ctx, world: World, viewX: number): void {
  const { clock, unplug } = world

  const life: Partial<Record<Area, () => void>> = {
    yard: () => drawYardLife(ctx, clock),
    office: () => drawOfficeDetailLife(ctx, world),
    servers: () => drawServerLife(ctx, clock),
    sewer: () => drawSewerLife(ctx, world),
    watchRoom: () => drawWatchRoomLife(ctx, world),
    forge: () => drawForgeDetailLife(ctx, clock),
    peaks: () => drawPeaksLife(ctx, clock),
    quench: () => drawQuenchLife(ctx, clock),
    dataCenter: () => drawDataCenterDetailLife(ctx, clock, unplug),
    archive: () => drawArchiveDetailLife(ctx, clock),
  }

  for (const area of new Set([
    areaAt(viewX),
    areaAt(viewX + viewport.width / 2),
    areaAt(viewX + viewport.width),
  ])) {
    life[area]?.()
  }
}
