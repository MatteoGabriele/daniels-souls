import { fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { arena } from '../level'
import type { World } from '../world'
import { BAY } from './dataCenterFront'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE

export function drawGates(ctx: Ctx, world: World): void {
  if (!world.gatesClosed) {
    return
  }

  drawGate(ctx, arena.left * TILE, BAY.top)
  drawGate(ctx, arena.right * TILE, 0)
}

function drawGate(ctx: Ctx, left: number, top: number): void {
  fillRect(ctx, '#5a5c64', left, top, TILE, FLOOR - top)

  for (let y = top; y < FLOOR; y += 6) {
    fillRect(ctx, '#3a3c44', left, y, TILE, 2)
  }

  fillRect(ctx, '#e0303c', left + 6, top + 8, 4, 4)
}
