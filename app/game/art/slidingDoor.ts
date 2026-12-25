import { ROWS, TILE } from '../constants'
import { DOORWAYS, isSliding, type Doorway } from '../doorways'
import { doorOpening, stepInShade } from '../doorSwing'
import { addGlow, fillRect } from '../pixel'
import type { World } from '../world'

type Ctx = CanvasRenderingContext2D

interface Leaf {
  body: string
  pane: string
  shine: string
  edge: string
}

const FLOOR = (ROWS - 2) * TILE
const DOOR = { half: 12, height: 26 }
const WALL_HALF = 24
const FRAME = { body: '#7a8090', light: '#a8b0c2', dark: '#2a2e38' }
const LEAVES: Record<'glass' | 'steel', Leaf> = {
  glass: { body: '#1c3448', pane: '#24506a', shine: '#5aa0bc', edge: '#7a8a9c' },
  steel: { body: '#3a404e', pane: '#1c3a4c', shine: '#5a6274', edge: '#20242e' },
}

export function drawDoorWall(ctx: Ctx, x: number, top: number): void {
  const left = x - WALL_HALF
  fillRect(ctx, '#3c404c', left, top, WALL_HALF * 2, FLOOR - top)
  for (let y = top + 16; y < FLOOR - DOOR.height - 6; y += 18) fillRect(ctx, '#30343e', left, y, WALL_HALF * 2, 1)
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
    if (!isSliding(door) || door.x < viewX - WALL_HALF || door.x > viewX + viewWidth + WALL_HALF) continue
    drawLeaves(ctx, door, doorOpening(world, door.x))
  }
}

function drawLeaves(ctx: Ctx, door: Doorway, opening: number): void {
  const { x, y } = door
  const top = y - DOOR.height
  const width = Math.round(DOOR.half * (1 - opening))
  const colors = LEAVES[door.kind === 'glass' ? 'glass' : 'steel']
  if (width > 0) {
    drawLeaf(ctx, colors, x - DOOR.half, top, width, 1)
    drawLeaf(ctx, colors, x + DOOR.half, top, width, -1)
  }
  const lamp = opening > 0 ? '#3aff8a' : '#ffd890'
  fillRect(ctx, lamp, x - 2, top - 2, 4, 1)
  addGlow(ctx, opening > 0 ? 'rgba(60,255,140,.35)' : 'rgba(255,216,144,.3)', x, top + 1, 14, 0.7)
}

function drawLeaf(ctx: Ctx, colors: Leaf, outer: number, top: number, width: number, side: 1 | -1): void {
  const at = (from: number, size: number) => (side === 1 ? outer + from : outer - from - size)
  fillRect(ctx, colors.body, at(0, width), top, width, DOOR.height)
  fillRect(ctx, colors.edge, at(width - 1, 1), top, 1, DOOR.height)
  if (width < 8) return
  const paneHeight = colors === LEAVES.glass ? DOOR.height - 7 : 7
  fillRect(ctx, colors.pane, at(width - 9, 6), top + 4, 6, paneHeight)
  fillRect(ctx, colors.shine, at(width - 9, 1), top + 4, 1, paneHeight - 1)
  fillRect(ctx, FRAME.light, at(width - 3, 1), top + 13, 1, 4)
}

export function drawStepInShade(ctx: Ctx, world: World): void {
  const door = world.crossing?.door
  if (!door || !isSliding(door)) return
  ctx.globalAlpha = stepInShade(world) * 0.9
  fillRect(ctx, '#0a0c12', door.x - DOOR.half, door.y - DOOR.height, DOOR.half * 2, DOOR.height)
  ctx.globalAlpha = 1
}
