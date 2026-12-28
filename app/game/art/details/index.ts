import { VIEW_WIDTH } from '../../constants'
import { areaAt, type Area } from '../../level'
import type { World } from '../../world'
import { drawArchiveDetailLife, drawArchiveDetails, drawArchiveFloor } from './archive'
import { drawDataCenterDetailLife, drawDataCenterDetails, drawDataCenterFloor } from './dataCenter'
import { drawForgeDetailLife, drawForgeDetails, drawForgeFloor } from './forge'
import { drawOfficeDetailLife, drawOfficeDetails, drawOfficeFloor } from './office'
import { drawPeaksDetails, drawPeaksLife } from './peaks'
import { drawQuenchDetails, drawQuenchFloor, drawQuenchLife } from './quench'
import { drawServerDetails, drawServerFloor, drawServerLife } from './servers'
import { drawServiceDetailLife, drawServiceDetails, drawServiceFloor } from './service'
import { drawSewerLife } from '../sewer/life'
import { drawWatchRoomLife } from '../watchRoom/life'
import { drawYardDetails, drawYardLife } from './yard'

type Ctx = CanvasRenderingContext2D

export function drawWallDetails(ctx: Ctx): void {
  drawYardDetails(ctx)
  drawOfficeDetails(ctx)
  drawServerDetails(ctx)
  drawForgeDetails(ctx)
  drawQuenchDetails(ctx)
  drawDataCenterDetails(ctx)
  drawServiceDetails(ctx)
  drawArchiveDetails(ctx)
}

export function drawFloorDetails(ctx: Ctx): void {
  drawOfficeFloor(ctx)
  drawServerFloor(ctx)
  drawForgeFloor(ctx)
  drawQuenchFloor(ctx)
  drawPeaksDetails(ctx)
  drawDataCenterFloor(ctx)
  drawServiceFloor(ctx)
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
    service: () => drawServiceDetailLife(ctx, clock),
    archive: () => drawArchiveDetailLife(ctx, clock),
  }
  for (const area of new Set([areaAt(viewX), areaAt(viewX + VIEW_WIDTH / 2), areaAt(viewX + VIEW_WIDTH)])) life[area]?.()
}
