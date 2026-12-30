import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { isBroken } from '../breakables'
import { grilleSpot, serviceGrille } from '../level'
import { VENT_SIZE } from '../vent'
import { isAirFlowing } from '../ventilation'
import type { World } from '../world'
import { drawPaperStrips, type PaperStrip } from './paperStrips'
import { drawFallenCover, drawVentCover } from './ventCover'
import { drawVentMouth } from './ventMouth'

type Ctx = CanvasRenderingContext2D

const SIZE = VENT_SIZE
const TOP = grilleSpot.y - SIZE.height
const DRAFT = { specks: 5, speed: 0.7, reach: 34 }

const COVER_STRIPS: PaperStrip[] = [
  { x: grilleSpot.x + 1, y: TOP + 3, length: 8, phase: 0 },
  { x: grilleSpot.x + 1, y: TOP + 6, length: 11, phase: 0.8 },
  { x: grilleSpot.x + 1, y: TOP + 9, length: 7, phase: 1.6 },
]

const RIM_STRIPS: PaperStrip[] = [
  { x: grilleSpot.x, y: TOP + 1, length: 10, phase: 0 },
  { x: grilleSpot.x, y: TOP + 4, length: 7, phase: 0.8 },
]

export function drawGrilles(ctx: Ctx, world: World): void {
  drawVentMouth(ctx, { x: serviceGrille.x - SIZE.width, y: serviceGrille.y }, -1)

  if (isBroken(world, 'grille')) {
    drawVentMouth(ctx, grilleSpot, 1)
    drawFallenCover(ctx, grilleSpot)
    drawPaperStrips(ctx, RIM_STRIPS, world.clock, true)
  } else {
    drawCover(ctx, world)
  }
}

function drawDraft(ctx: Ctx, clock: number): void {
  for (let i = 0; i < DRAFT.specks; i++) {
    const age = (clock * DRAFT.speed + i / DRAFT.specks) % 1

    ctx.globalAlpha = 0.45 * (1 - age)

    const y = TOP + 3 + noise(i) * 8
    const flutter = Math.sin(clock * 4 + i * 2) * 2

    fillRect(ctx, '#c8d4e0', grilleSpot.x - 3 - age * DRAFT.reach, y + flutter, 2, 1)
  }

  ctx.globalAlpha = 1
}

function drawCover(ctx: Ctx, world: World): void {
  drawVentCover(ctx, grilleSpot, world.cracks.grille, world.clock)
  drawPaperStrips(ctx, COVER_STRIPS, world.clock, isAirFlowing(world))

  if (isAirFlowing(world)) {
    drawDraft(ctx, world.clock)
  }
}
