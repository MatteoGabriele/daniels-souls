import { SERVICE_BELT } from '../../belts'
import { drawBelt, drawHatch } from '../belt'
import { ROOM } from '../serviceLayout'
import { drawBoxes } from './boxes'
import { drawCage } from './cage'
import { drawConsole } from './console'
import { drawFanHousing } from './fan'
import { drawNotice } from './notice'
import { drawShell } from './shell'
import { drawSmallThings } from './smallThings'

export function drawEngineDeck(ctx: CanvasRenderingContext2D): void {
  drawShell(ctx)
  drawCage(ctx)
  drawFanHousing(ctx)
  drawConsole(ctx)
  drawNotice(ctx)
  drawBoxes(ctx)
  drawBelt(ctx, SERVICE_BELT, ROOM.top)
  drawHatch(ctx, ROOM.left, SERVICE_BELT.y)
  drawHatch(ctx, SERVICE_BELT.right, SERVICE_BELT.y)
  drawSmallThings(ctx)
}
