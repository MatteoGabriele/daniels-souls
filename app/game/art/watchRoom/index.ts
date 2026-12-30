import { fillRect } from '#engine/pixel'
import { watchHatch } from '../../level'
import { drawAdminCorner } from '../adminCorner/index'
import { drawHatch } from '../hatch'
import { drawCables } from './cables'
import { drawConsole } from './console'
import { BUCKET_X, FLOOR } from './layout'
import { drawFloor, drawWall } from './wall'

export function drawWatchRoom(ctx: CanvasRenderingContext2D): void {
  drawWall(ctx)
  drawCables(ctx)
  drawAdminCorner(ctx)
  drawConsole(ctx)
  drawHatch(ctx, watchHatch)
  fillRect(ctx, '#7a8488', BUCKET_X, FLOOR - 6, 8, 6)
  fillRect(ctx, '#a8b2b6', BUCKET_X, FLOOR - 6, 8, 1)
  drawFloor(ctx)
}
