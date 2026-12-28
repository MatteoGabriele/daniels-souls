import { drawPlanBoard } from '../planBoard'
import { drawBedroom } from './bedroom'
import { drawStudy } from './desk'
import { drawPlanks } from './planks'
import { drawSideboard } from './sideboard'

export function drawLiving(ctx: CanvasRenderingContext2D): void {
  drawPlanks(ctx)
  drawBedroom(ctx)
  drawPlanBoard(ctx)
  drawSideboard(ctx)
  drawStudy(ctx)
}
