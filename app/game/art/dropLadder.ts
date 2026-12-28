import { officeLadder } from '../level'
import { fillRect } from '../pixel'
import type { World } from '../world'
import { CEILING_Y } from './headquarters'

type Ctx = CanvasRenderingContext2D

const STEEL = { light: '#8a94a6', body: '#5a6272', dark: '#2c313c' }
const HALF = 5
const RUNG = 6

export function drawDropLadder(ctx: Ctx, { save }: World): void {
  if (!save.ladderDown) return
  const { x, y: bottom } = officeLadder
  fillRect(ctx, STEEL.dark, x - HALF - 3, CEILING_Y - 2, HALF * 2 + 6, 4)
  fillRect(ctx, '#020304', x - HALF - 1, CEILING_Y - 1, HALF * 2 + 2, 3)
  for (let rung = bottom - 4; rung > CEILING_Y; rung -= RUNG) {
    fillRect(ctx, STEEL.body, x - HALF, rung, HALF * 2, 1)
    fillRect(ctx, STEEL.dark, x - HALF, rung + 1, HALF * 2, 1)
  }
  for (const side of [-HALF, HALF - 1]) {
    fillRect(ctx, STEEL.body, x + side, CEILING_Y, 2, bottom - CEILING_Y)
    fillRect(ctx, STEEL.light, x + side, CEILING_Y, 1, bottom - CEILING_Y)
  }
}
