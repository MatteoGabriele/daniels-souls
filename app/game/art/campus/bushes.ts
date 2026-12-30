import { fillRect } from '#engine/pixel'
import { matteoBush } from '../../level'
import { isRustling, matteoStance } from '../../matteo'
import type { World } from '../../world'
import { FLOOR } from './layout'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

interface Bush {
  x: number
  half: number
  height: number
}

const LEAF = { edge: '#0c1610', dark: '#14281c', body: '#1e3c28', light: '#326040' }
const SIDE_BUSH: Bush = { x: matteoBush.x + 26, half: 14, height: 16 }
const HIDEOUT: Bush = { x: matteoBush.x, half: 18, height: 24 }
const DISGUISE: Bush = { x: matteoBush.x + 6, half: 12, height: 18 }
const CARRY = { lift: 2, bob: 3 }
const BLINK = { every: 4.2, time: 0.16, away: 1.3 }
const MARGIN = 60

const isInView = (viewX: number) =>
  HIDEOUT.x > viewX - MARGIN && HIDEOUT.x < viewX + viewport.width + MARGIN

export function drawBushes(ctx: Ctx, world: World, viewX: number): void {
  if (!isInView(viewX)) {
    return
  }

  drawDisguise(ctx, world)
  drawBush(ctx, SIDE_BUSH)

  const rustle = isRustling(world) ? Math.round(Math.sin(world.clock * 42)) : 0

  drawBush(ctx, HIDEOUT, rustle)

  if (world.matteo.phase === 'inside') {
    drawEyes(ctx, world.clock)
  }
}

function drawDisguise(ctx: Ctx, world: World): void {
  const stance = matteoStance(world)

  if (!stance) {
    return
  }

  let lift: number

  if (stance.walked === null) {
    lift = 0
  } else {
    lift = CARRY.lift + (Math.floor(stance.walked / CARRY.bob) % 2)
  }

  drawBush(ctx, DISGUISE, Math.round(stance.x) - DISGUISE.x, lift)
}

function drawBush(ctx: Ctx, { x, half, height }: Bush, shift = 0, lift = 0): void {
  const floor = FLOOR - lift

  for (let dx = -half; dx <= half; dx++) {
    const dome = Math.sqrt(1 - (dx / (half + 1)) ** 2)
    const top = Math.round(height * (0.35 + dome * 0.65) + Math.sin(dx * 1.9 + x) * 1.6)
    const left = x + dx + shift

    fillRect(ctx, LEAF.edge, left, floor - top - 1, 1, top + 1)
    fillRect(ctx, LEAF.body, left, floor - top, 1, top)
    fillRect(ctx, LEAF.dark, left, floor - Math.round(top * 0.4), 1, Math.round(top * 0.4))

    if ((dx + half) % 3 === 0) {
      fillRect(ctx, LEAF.light, left, floor - top, 1, 2)
    }

    for (let y = 5 + ((dx * 7 + half * 7) % 5); y < top; y += 6) {
      const leafColor = (dx + y) % 2 ? LEAF.light : LEAF.edge

      fillRect(ctx, leafColor, left, floor - y, 1, 1)
    }
  }
}

function drawEyes(ctx: Ctx, clock: number): void {
  const t = clock % BLINK.every

  if (t < BLINK.away || (t > 2.6 && t < 2.6 + BLINK.time)) {
    return
  }

  const eyes = [-3, 2]

  for (const dx of eyes) {
    fillRect(ctx, LEAF.edge, HIDEOUT.x + dx - 1, FLOOR - 15, 4, 4)
    fillRect(ctx, '#e8e4d8', HIDEOUT.x + dx, FLOOR - 14, 2, 2)
    fillRect(ctx, '#0c0a10', HIDEOUT.x + dx, FLOOR - 14, 1, 2)
  }
}
