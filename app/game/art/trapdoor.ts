import { fillRect } from '#engine/pixel'
import { TILE } from '../constants'
import { trapdoor } from '../level'
import { drawCable } from './cable'
import { HATCH_EDGE } from './cableRoute'

type Ctx = CanvasRenderingContext2D

const LEFT = trapdoor.x - TILE / 2
const FLOOR = trapdoor.y
const STEEL = { body: '#5a606c', light: '#8a909c', dark: '#2a2e38' }
const HAZARD = ['#e8c02a', '#14161c']

export function drawTrapdoor(ctx: Ctx, open: boolean): void {
  if (open) {
    drawOpenHatch(ctx)
  } else {
    drawClosedHatch(ctx)
  }
}

function drawClosedHatch(ctx: Ctx): void {
  fillRect(ctx, STEEL.dark, LEFT - 1, FLOOR - 1, TILE + 2, 5)
  fillRect(ctx, STEEL.body, LEFT, FLOOR - 1, TILE, 4)
  fillRect(ctx, STEEL.light, LEFT, FLOOR - 1, TILE, 1)

  for (let x = 0; x < TILE; x += 4) {
    fillRect(ctx, HAZARD[(x / 4) % 2] ?? '#e8c02a', LEFT + x, FLOOR + 2, 4, 1)
  }

  fillRect(ctx, STEEL.dark, LEFT + 6, FLOOR - 3, 4, 1)
  fillRect(ctx, STEEL.dark, LEFT + 5, FLOOR - 2, 1, 1)
  fillRect(ctx, STEEL.dark, LEFT + 10, FLOOR - 2, 1, 1)

  const edgeOffsets = [1, TILE - 2]

  for (const dx of edgeOffsets) {
    fillRect(ctx, STEEL.light, LEFT + dx, FLOOR, 1, 1)
  }
}

function drawOpenHatch(ctx: Ctx): void {
  fillRect(ctx, '#020203', LEFT, FLOOR, TILE, 2 * TILE)

  const hingeOffsets = [5, 13]

  for (const dx of hingeOffsets) {
    fillRect(ctx, '#2a2e38', LEFT + dx, FLOOR, 1, 2 * TILE)
  }

  for (let y = FLOOR + 4; y < FLOOR + 2 * TILE; y += 5) {
    fillRect(ctx, '#2a2e38', LEFT + 5, y, 9, 1)
  }

  fillRect(ctx, STEEL.light, LEFT, FLOOR, TILE, 1)
  fillRect(ctx, STEEL.body, LEFT, FLOOR + 1, TILE, 1)
  drawCable(ctx, HATCH_EDGE, { x: HATCH_EDGE.x, y: FLOOR + 2 * TILE })

  const x = LEFT + TILE

  fillRect(ctx, STEEL.dark, x, FLOOR - TILE - 1, 4, TILE + 1)
  fillRect(ctx, STEEL.body, x + 1, FLOOR - TILE, 2, TILE)

  for (let y = 0; y < TILE; y += 4) {
    fillRect(ctx, HAZARD[(y / 4) % 2] ?? '#e8c02a', x + 3, FLOOR - TILE + y, 1, 4)
  }

  fillRect(ctx, STEEL.light, x + 1, FLOOR - TILE, 2, 1)
}
