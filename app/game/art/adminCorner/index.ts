import { drawLibrary } from './library'
import { drawDesk } from './desk'
import { LEFT } from './layout'
import { drawCornerProps } from './props'
import { drawCornerWall } from './wall'

export function drawAdminCorner(ctx: CanvasRenderingContext2D): void {
  ctx.save()
  ctx.translate(LEFT, 0)
  drawCornerWall(ctx)
  drawDesk(ctx)
  drawCornerProps(ctx)
  drawLibrary(ctx)
  ctx.restore()
}
