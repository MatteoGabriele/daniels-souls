import { VIEW_WIDTH } from '../../constants'
import { matteoBush } from '../../level'
import { isRustling } from '../../matteo'
import { fillRect } from '../../pixel'
import type { World } from '../../world'
import { FLOOR } from './layout'

type Ctx = CanvasRenderingContext2D

interface Bush {
  x: number
  half: number
  height: number
}

const LEAF = { edge: '#0c1610', dark: '#14281c', body: '#1e3c28', light: '#326040' }
const SIDE_BUSHES: Bush[] = [{ x: matteoBush.x - 25, half: 11, height: 4 }, { x: matteoBush.x + 26, half: 14, height: 16 }]
const HIDEOUT: Bush = { x: matteoBush.x, half: 18, height: 24 }
const BLINK = { every: 4.2, time: 0.16, away: 1.3 }
const MARGIN = 60

const isInView = (viewX: number) => HIDEOUT.x > viewX - MARGIN && HIDEOUT.x < viewX + VIEW_WIDTH + MARGIN

export function drawBushes(ctx: Ctx, world: World, viewX: number): void {
  if (!isInView(viewX)) return
  for (const bush of SIDE_BUSHES) drawBush(ctx, bush, 0)
  drawBush(ctx, HIDEOUT, isRustling(world) ? Math.round(Math.sin(world.clock * 42)) : 0)
  if (world.matteo.phase === 'inside') drawEyes(ctx, world.clock)
}

function drawBush(ctx: Ctx, { x, half, height }: Bush, shake: number): void {
  for (let dx = -half; dx <= half; dx++) {
    const dome = Math.sqrt(1 - (dx / (half + 1)) ** 2)
    const top = Math.round(height * (0.35 + dome * 0.65) + Math.sin(dx * 1.9 + x) * 1.6)
    const left = x + dx + shake
    fillRect(ctx, LEAF.edge, left, FLOOR - top - 1, 1, top + 1)
    fillRect(ctx, LEAF.body, left, FLOOR - top, 1, top)
    fillRect(ctx, LEAF.dark, left, FLOOR - Math.round(top * 0.4), 1, Math.round(top * 0.4))
    if ((dx + half) % 3 === 0) fillRect(ctx, LEAF.light, left, FLOOR - top, 1, 2)
    for (let y = 5 + ((dx * 7 + half * 7) % 5); y < top; y += 6) fillRect(ctx, (dx + y) % 2 ? LEAF.light : LEAF.edge, left, FLOOR - y, 1, 1)
  }
}

function drawEyes(ctx: Ctx, clock: number): void {
  const t = clock % BLINK.every
  if (t < BLINK.away || (t > 2.6 && t < 2.6 + BLINK.time)) return
  for (const dx of [-3, 2]) {
    fillRect(ctx, LEAF.edge, HIDEOUT.x + dx - 1, FLOOR - 15, 4, 4)
    fillRect(ctx, '#e8e4d8', HIDEOUT.x + dx, FLOOR - 14, 2, 2)
    fillRect(ctx, '#0c0a10', HIDEOUT.x + dx, FLOOR - 14, 1, 2)
  }
}
