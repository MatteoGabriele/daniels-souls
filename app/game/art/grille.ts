import { isBroken } from '../breakables'
import { grilleSpot, serviceGrille, type Point } from '../level'
import { fillRect } from '../pixel'
import { VENT_SIZE } from '../vent'
import type { World } from '../world'
import { drawWeb } from './webs'

type Ctx = CanvasRenderingContext2D

const SIZE = VENT_SIZE
const SLITS = [4, 6, 8]
const RIBBON = { color: '#7e7460', length: 6, speed: 7 }
const RUST_SPOTS = [[1, 9], [7, 3], [6, 10]] as const
const JOLT_TIME = 0.2

export function drawGrilles(ctx: Ctx, world: World): void {
  drawOpening(ctx, { x: serviceGrille.x - SIZE.width, y: serviceGrille.y }, -1)
  if (isBroken(world, 'grille')) {
    drawOpening(ctx, grilleSpot, 1)
    fillRect(ctx, '#8a909e', grilleSpot.x - 13, grilleSpot.y - 2, 10, 1)
    fillRect(ctx, '#5a606c', grilleSpot.x - 12, grilleSpot.y - 1, 10, 1)
  } else drawCover(ctx, world)
}

function drawOpening(ctx: Ctx, { x, y }: Point, side: number): void {
  const top = y - SIZE.height
  fillRect(ctx, '#7a808c', x - (side < 0 ? 1 : 0), top - 2, SIZE.width + 1, 2)
  fillRect(ctx, '#020304', x, top, SIZE.width, SIZE.height)
  fillRect(ctx, '#3a3e48', x, y - 1, SIZE.width, 1)
  drawWeb(ctx, { x: side > 0 ? x + SIZE.width - 1 : x, y: top, side: -side, down: 1, size: 9 })
}

function drawCover(ctx: Ctx, world: World): void {
  const { hits, joltAt } = world.cracks.grille
  const left = grilleSpot.x + (world.clock - joltAt < JOLT_TIME ? 1 : 0)
  const top = grilleSpot.y - SIZE.height
  const width = SIZE.width
  fillRect(ctx, '#020304', grilleSpot.x, top, width, SIZE.height)
  fillRect(ctx, '#3e4552', left, top + hits, width, SIZE.height - 1 - hits)
  fillRect(ctx, '#646e7e', left, top + hits, width, 1)
  fillRect(ctx, '#242932', left, grilleSpot.y - 2, width, 1)
  for (const y of SLITS) fillRect(ctx, '#030406', left + 2, top + y, 6, 1)
  for (const [dx, dy] of RUST_SPOTS) fillRect(ctx, '#4e3c3a', left + dx, top + dy, 2, 1)
  for (const dx of [1, width - 2]) {
    if (hits === 0) fillRect(ctx, '#7c8696', left + dx, top + 2, 1, 1)
    fillRect(ctx, '#7c8696', left + dx, grilleSpot.y - 4, 1, 1)
  }
  drawRibbon(ctx, left + 2, top + 6, world.clock)
}

function drawRibbon(ctx: Ctx, x: number, y: number, clock: number): void {
  for (let i = 0; i < RIBBON.length; i++) {
    const sway = Math.sin(clock * RIBBON.speed - i * 0.9) * (i / RIBBON.length) * 1.5
    fillRect(ctx, RIBBON.color, x - i, Math.round(y + i * 0.4 + sway), 1, 1)
  }
}
