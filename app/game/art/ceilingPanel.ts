import { fillRect } from '#engine/pixel'
import { isBroken } from '../breakables'
import { ROOFTOP_OPEN, ropeSpot } from '../level'
import type { World } from '../world'
import { CEILING_Y } from './headquarters'

type Ctx = CanvasRenderingContext2D

const HALF = 9
const DROOP = 4
const DUST = { period: 4, fall: 1.6, grains: [6, 3, 7, 5] }

export function drawCeilingPanel(ctx: Ctx, world: World, jolt: number): void {
  if (!ROOFTOP_OPEN) {
    return
  }

  if (isBroken(world, 'ceilingPanel')) {
    drawHole(ctx)
    drawRopeLadder(ctx, ropeSpot.x, CEILING_Y - 2, ropeSpot.y - 5, world.clock)

    return
  }

  const { hits } = world.cracks.ceilingPanel
  const left = ropeSpot.x - HALF + jolt

  for (let col = 0; col < HALF * 2; col++) {
    const drop = Math.round((col / (HALF * 2)) * (DROOP + hits))

    fillRect(ctx, '#020304', left + col, CEILING_Y, 1, drop)
    fillRect(ctx, '#5a606c', left + col, CEILING_Y + drop, 1, 1)
    fillRect(ctx, '#343a46', left + col, CEILING_Y + drop + 1, 1, 1)
  }

  drawDust(ctx, world.clock)
}

function drawDust(ctx: Ctx, clock: number): void {
  const age = clock % DUST.period

  if (age > DUST.fall) {
    return
  }

  ctx.globalAlpha = 0.8 * (1 - age / DUST.fall)

  for (const [i, x] of DUST.grains.entries()) {
    fillRect(ctx, '#c8c4b4', ropeSpot.x + x, CEILING_Y + DROOP + age * (12 + i * 4), 1, 1)
  }

  ctx.globalAlpha = 1
}

function drawHole(ctx: Ctx): void {
  fillRect(ctx, '#5a606c', ropeSpot.x - HALF - 1, CEILING_Y - 5, HALF * 2 + 2, 6)
  fillRect(ctx, '#020304', ropeSpot.x - HALF, CEILING_Y - 5, HALF * 2, 6)
}

export function drawRopeLadder(
  ctx: Ctx,
  x: number,
  top: number,
  bottom: number,
  clock: number,
): void {
  for (let y = top; y < bottom; y++) {
    const sway = Math.round(Math.sin(clock * 1.3) * ((y - top) / (bottom - top)) * 1.4)

    const ropeSides = [-4, 3]

    for (const side of ropeSides) {
      fillRect(ctx, '#b89a6a', x + side + sway, y, 1, 1)
    }

    if ((y - top) % 5 === 3) {
      fillRect(ctx, '#8a6a44', x - 4 + sway, y, 8, 1)
    }
  }
}
