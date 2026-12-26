import { isBroken } from '../breakables'
import { grilleSpot, serviceGrille } from '../level'
import { fillRect, noise } from '../pixel'
import { VENT_SIZE } from '../vent'
import { isAirFlowing } from '../ventilation'
import type { World } from '../world'
import { drawPaperStrips, type PaperStrip } from './paperStrips'
import { drawVentMouth } from './ventMouth'

type Ctx = CanvasRenderingContext2D

const SIZE = VENT_SIZE
const SLITS = [4, 6, 8]
const RUST_SPOTS = [[1, 9], [7, 3], [6, 10]] as const
const JOLT_TIME = 0.2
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
    drawFallenCover(ctx)
    drawPaperStrips(ctx, RIM_STRIPS, world.clock, true)
  } else drawCover(ctx, world)
}

function drawDraft(ctx: Ctx, clock: number): void {
  for (let i = 0; i < DRAFT.specks; i++) {
    const age = (clock * DRAFT.speed + i / DRAFT.specks) % 1
    ctx.globalAlpha = 0.45 * (1 - age)
    fillRect(ctx, '#c8d4e0', grilleSpot.x - 3 - age * DRAFT.reach, TOP + 3 + noise(i) * 8 + Math.sin(clock * 4 + i * 2) * 2, 2, 1)
  }
  ctx.globalAlpha = 1
}

function drawFallenCover(ctx: Ctx): void {
  const left = grilleSpot.x - 14
  const top = grilleSpot.y - 2
  fillRect(ctx, '#8a94a4', left, top, 11, 1)
  fillRect(ctx, '#3e4552', left + 1, top + 1, 11, 1)
  fillRect(ctx, '#8a94a4', left - 1, top - 1, 2, 1)
}

function drawCover(ctx: Ctx, world: World): void {
  const { hits, joltAt } = world.cracks.grille
  const left = grilleSpot.x + (world.clock - joltAt < JOLT_TIME ? 1 : 0)
  const width = SIZE.width
  fillRect(ctx, '#020304', grilleSpot.x, TOP, width, SIZE.height)
  fillRect(ctx, '#3e4552', left, TOP + hits, width, SIZE.height - 1 - hits)
  fillRect(ctx, '#646e7e', left, TOP + hits, width, 1)
  fillRect(ctx, '#242932', left, grilleSpot.y - 2, width, 1)
  for (const y of SLITS) fillRect(ctx, '#030406', left + 2, TOP + y, 6, 1)
  for (const [dx, dy] of RUST_SPOTS) fillRect(ctx, '#4e3c3a', left + dx, TOP + dy, 2, 1)
  for (const dx of [1, width - 2]) {
    if (hits === 0) fillRect(ctx, '#7c8696', left + dx, TOP + 2, 1, 1)
    fillRect(ctx, '#7c8696', left + dx, grilleSpot.y - 4, 1, 1)
  }
  drawPaperStrips(ctx, COVER_STRIPS, world.clock, isAirFlowing(world))
  if (isAirFlowing(world)) drawDraft(ctx, world.clock)
}
