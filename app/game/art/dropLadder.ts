import { fillRect } from '#engine/pixel'
import { hallLadder } from '../level'
import type { World } from '../world'
import { CEILING_Y } from './headquarters'

type Ctx = CanvasRenderingContext2D

const STEEL = { light: '#8a94a6', body: '#5a6272', dark: '#2c313c' }
const HATCH = { half: 11, seam: '#050609', edge: '#22252e', panel: '#3a3f4a' }
const HALF = 5
const RUNG = 6

export function drawDropLadder(ctx: Ctx, { save }: World): void {
  if (save.ladderDown) {
    drawOpenHatch(ctx)
  } else {
    drawShutHatch(ctx)
  }
}

function drawShutHatch(ctx: Ctx): void {
  const { x } = hallLadder

  const seamSides = [-HATCH.half, HATCH.half]

  for (const side of seamSides) {
    fillRect(ctx, HATCH.seam, x + side, CEILING_Y - 4, 1, 5)
  }

  fillRect(ctx, HATCH.edge, x - HATCH.half + 1, CEILING_Y, HATCH.half * 2 - 1, 1)
}

function drawOpenHatch(ctx: Ctx): void {
  const { x, y: bottom } = hallLadder

  fillRect(ctx, STEEL.dark, x - HATCH.half - 1, CEILING_Y - 4, HATCH.half * 2 + 3, 5)
  fillRect(ctx, '#020304', x - HATCH.half, CEILING_Y - 4, HATCH.half * 2 + 1, 5)
  fillRect(ctx, HATCH.panel, x - HATCH.half, CEILING_Y, 2, HATCH.half * 2)
  fillRect(ctx, STEEL.body, x - HATCH.half, CEILING_Y, 1, HATCH.half * 2)

  for (let i = 0; i < 4; i++) {
    fillRect(ctx, STEEL.dark, x - HATCH.half + 2 + i, CEILING_Y + 13 - i * 3, 1, 3)
  }

  for (let rung = bottom - 4; rung > CEILING_Y; rung -= RUNG) {
    fillRect(ctx, STEEL.body, x - HALF, rung, HALF * 2, 1)
    fillRect(ctx, STEEL.dark, x - HALF, rung + 1, HALF * 2, 1)
  }

  const railSides = [-HALF, HALF - 1]

  for (const side of railSides) {
    fillRect(ctx, STEEL.body, x + side, CEILING_Y - 3, 2, bottom - CEILING_Y + 3)
    fillRect(ctx, STEEL.light, x + side, CEILING_Y - 3, 1, bottom - CEILING_Y + 3)
  }
}
