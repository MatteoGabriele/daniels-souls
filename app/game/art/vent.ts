import { fillRect } from '#engine/pixel'
import { catSpot, vent } from '../level'
import { VENT_SIZE, type VentState } from '../vent'
import { drawSleepingCat } from './cat'
import { drawFallenCover, drawVentCover } from './ventCover'
import { drawVentMouth } from './ventMouth'

type Ctx = CanvasRenderingContext2D

const SNORE = { period: 20, life: 1.8, color: '#a8b8d8', alpha: 0.4, drift: 5, rise: 8 }
const TOP = vent.y - VENT_SIZE.height

export function drawVent(
  ctx: Ctx,
  state: VentState,
  open: boolean,
  catAwake: boolean,
  clock: number,
): void {
  if (open) {
    drawVentMouth(ctx, vent, 1)
    drawFallenCover(ctx, vent)

    if (!catAwake) {
      drawSleepingCat(ctx, catSpot, clock)
    }
  } else {
    drawVentCover(ctx, vent, state, clock)
  }

  if (!catAwake) {
    drawSnore(ctx, clock)
  }
}

function drawSnore(ctx: Ctx, clock: number): void {
  const age = (clock % SNORE.period) / SNORE.life

  if (age > 1) {
    return
  }

  ctx.globalAlpha = Math.min(1, (1 - age) * 2) * SNORE.alpha

  const x = vent.x - 4 - age * SNORE.drift + Math.sin(age * 6)
  const y = TOP + 4 - age * SNORE.rise

  drawSmallZ(ctx, x, y)
  ctx.globalAlpha = 1
}

function drawSmallZ(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, SNORE.color, x, y, 3, 1)
  fillRect(ctx, SNORE.color, x + 1, y + 1, 1, 1)
  fillRect(ctx, SNORE.color, x, y + 2, 3, 1)
}
