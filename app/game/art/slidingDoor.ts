import { drawPanels, drawStreaks } from '#engine/materials'
import { addGlow, fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { DOORWAYS, isSliding, type Doorway } from '../doorways'
import { doorOpening, stepInShade } from '../doorSwing'
import type { World } from '../world'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const DOOR = { half: 12, height: 26 }
const WALL_HALF = 24
const FRAME = { body: '#7a8090', light: '#a8b0c2', dark: '#2a2e38' }
const LEAF = { body: '#3a404e', pane: '#1c3a4c', shine: '#5a6274', edge: '#20242e' }
const PANE_HEIGHT = 7

export function drawDoorWall(ctx: Ctx, x: number, top: number): void {
  const left = x - WALL_HALF
  const width = WALL_HALF * 2

  drawPanels(
    ctx,
    { left, top, width, height: FLOOR - top },
    { color: '#3c404c', width: 24, height: 22, seed: x },
  )

  drawStreaks(ctx, { left, top: top + 4, width, height: 60 }, 5, x)
  fillRect(ctx, '#565c6a', left, top, 1, FLOOR - top)
  fillRect(ctx, '#1c1f26', left + WALL_HALF * 2 - 1, top, 1, FLOOR - top)
  fillRect(ctx, '#23262e', left, FLOOR - 3, WALL_HALF * 2, 3)
}

export function drawSlidingFrame(ctx: Ctx, { x, y }: Doorway): void {
  const left = x - DOOR.half
  const top = y - DOOR.height
  const width = DOOR.half * 2

  fillRect(ctx, FRAME.dark, left - 3, top - 4, width + 6, DOOR.height + 4)
  fillRect(ctx, FRAME.body, left - 2, top - 3, width + 4, DOOR.height + 3)
  fillRect(ctx, FRAME.light, left - 2, top - 3, width + 4, 1)
  fillRect(ctx, '#0a0c12', left, top, width, DOOR.height)
  fillRect(ctx, '#1a1e28', left + 4, top + 3, width - 8, DOOR.height - 6)
  fillRect(ctx, '#262b38', left + 2, y - 3, width - 4, 3)
}

export function drawSlidingDoors(ctx: Ctx, world: World, viewX: number, viewWidth: number): void {
  for (const door of DOORWAYS) {
    if (!isSliding(door) || door.x < viewX - WALL_HALF || door.x > viewX + viewWidth + WALL_HALF) {
      continue
    }

    drawLeaves(ctx, door, doorOpening(world, door.x))
  }
}

function drawLeaves(ctx: Ctx, door: Doorway, opening: number): void {
  const { x, y } = door
  const top = y - DOOR.height
  const width = Math.round(DOOR.half * (1 - opening))

  if (width > 0) {
    drawLeaf(ctx, x - DOOR.half, top, width, 1)
    drawLeaf(ctx, x + DOOR.half, top, width, -1)
  }

  const lamp = opening > 0 ? '#3aff8a' : '#ffd890'

  fillRect(ctx, lamp, x - 2, top - 2, 4, 1)

  const lampGlow = opening > 0 ? 'rgba(60,255,140,.35)' : 'rgba(255,216,144,.3)'

  addGlow(ctx, lampGlow, x, top + 1, 14, 0.7)
}

function drawLeaf(ctx: Ctx, outer: number, top: number, width: number, side: 1 | -1): void {
  const at = (from: number, size: number) => {
    if (side === 1) {
      return outer + from
    }

    return outer - from - size
  }

  fillRect(ctx, LEAF.body, at(0, width), top, width, DOOR.height)
  fillRect(ctx, LEAF.edge, at(width - 1, 1), top, 1, DOOR.height)

  if (width < 8) {
    return
  }

  fillRect(ctx, LEAF.pane, at(width - 9, 6), top + 4, 6, PANE_HEIGHT)
  fillRect(ctx, LEAF.shine, at(width - 9, 1), top + 4, 1, PANE_HEIGHT - 1)
  fillRect(ctx, FRAME.light, at(width - 3, 1), top + 13, 1, 4)
}

export function drawStepInShade(ctx: Ctx, world: World): void {
  const door = world.crossing?.door

  if (!door || !isSliding(door)) {
    return
  }

  ctx.globalAlpha = stepInShade(world) * 0.9
  fillRect(ctx, '#0a0c12', door.x - DOOR.half, door.y - DOOR.height, DOOR.half * 2, DOOR.height)
  ctx.globalAlpha = 1
}
