import { TILE } from '../../constants'
import { loftHatch } from '../../level'
import { fillRect } from '../../pixel'
import { drawWeb } from '../webs'
import { drawProjector } from './board'
import { drawWorkstation } from './desk'
import { drawFloorFront } from './floorFront'
import { drawHall } from './hall'
import { DUCT, ROOM } from './layout'
import { drawNook } from './nook'
import { drawDuctwork, drawShell } from './shell'

type Ctx = CanvasRenderingContext2D

export function drawLoft(ctx: Ctx): void {
  drawShell(ctx)
  drawFloorFront(ctx)
  drawDuctwork(ctx, DUCT.y, DUCT.height)
  drawNook(ctx)
  drawWorkstation(ctx)
  drawHall(ctx)
  drawProjector(ctx)
  drawWeb(ctx, { x: ROOM.left, y: ROOM.top, side: 1, down: 1, size: 14 })
  drawWeb(ctx, { x: ROOM.right - 1, y: ROOM.top, side: -1, down: 1, size: 20 })
}

export function drawLoftHatch(ctx: Ctx): void {
  const { x, y } = loftHatch
  const left = x - TILE / 2
  fillRect(ctx, '#020203', left, y, TILE, 2 * TILE)
  for (const dx of [-5, 4]) fillRect(ctx, '#5a6272', x + dx, y, 1, 2 * TILE)
  for (let rung = y + 4; rung < y + 2 * TILE; rung += 6) fillRect(ctx, '#5a6272', x - 5, rung, 10, 1)
  fillRect(ctx, '#d8a040', left - 1, y, TILE + 2, 1)
  for (const dx of [-1, TILE]) fillRect(ctx, '#d0a03a', left + dx, y - 14, 1, 14)
  fillRect(ctx, '#f0c850', left - 1, y - 14, 4, 1)
  fillRect(ctx, '#f0c850', left + TILE - 3, y - 14, 4, 1)
}
