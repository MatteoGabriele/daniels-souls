import { GIVE_TIME, HANDOVER_TIME, matteoSpot } from '../matteo'
import { drawSprite, fillRect, recolor, type Palette, type SpriteRows } from '../pixel'
import type { World } from '../world'
import { line, reachOut, type Point } from './agent'
import { drawDevice, scannerTip } from './scanner'

type Ctx = CanvasRenderingContext2D

const BODY: SpriteRows = [
  '...RRRRR...',
  '..RRRRWWR..',
  '..RRRRWWRR.',
  '..hhrrrrrrr',
  '..hhsgggggg',
  '..hggwegweg',
  '..hssggNNgg',
  '..hssmmNNmm',
  '...sssssss.',
  '..RRoRRoR..',
  '.RRRoRRoR..',
  '.RRRyooyo..',
  '.RRoooooo..',
  '.RRoooooo..',
  '.WWoooooo..',
  '...oooooo..',
  '...oo.oo...',
  '...oo.oo...',
  '...bbb.bbb.',
]
const COLORS: Palette = {
  R: '#d8362a', r: '#96201a', W: '#fff6ea', h: '#4a2e1e', s: '#e8b896', g: '#1a1420', w: '#dff2ff', e: '#1a1420', N: '#f08a70',
  m: '#4e2c1a', o: '#3f5a9a', y: '#ffd24a', b: '#6a3a22',
}
const OUTLINE = recolor(COLORS, '#140c10')
const WIDTH = 11
export const MATTEO_HEIGHT = BODY.length
const FACING = -1
const REST = { angle: 1.2, length: 4 }
const REACH = { angle: -0.4, length: 7 }

const mix = (from: number, to: number, amount: number) => from + (to - from) * amount

export function drawMatteo(ctx: Ctx, world: World, spot = matteoSpot(world)): void {
  if (!spot) return
  const left = Math.round(spot.x - WIDTH / 2)
  const top = Math.round(spot.y) - MATTEO_HEIGHT
  for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) drawSprite(ctx, BODY, OUTLINE, left + dx, top + dy, true)
  drawSprite(ctx, BODY, COLORS, left, top, true)
  if (world.matteo.phase !== 'give') drawArm(ctx, spot, 0)
}

export function drawHandover(ctx: Ctx, world: World): void {
  const spot = matteoSpot(world)
  const { phase, time } = world.matteo
  if (!spot || phase !== 'give') return
  const given = time >= HANDOVER_TIME
  const hand = drawArm(ctx, spot, given ? Math.max(0, 2 - time / HANDOVER_TIME) : time / HANDOVER_TIME)
  if (given) drawShine(ctx, scannerTip(world.player), (time - HANDOVER_TIME) / (GIVE_TIME - HANDOVER_TIME))
  else drawDevice(ctx, { x: Math.round(hand.x) - 3, y: Math.round(hand.y) - 1 }, 1, world.clock)
}

function drawArm(ctx: Ctx, spot: Point, stretch: number): Point {
  const shoulder: Point = { x: Math.round(spot.x) - 2, y: Math.round(spot.y) - 8 }
  const hand = reachOut(shoulder, FACING, { angle: mix(REST.angle, REACH.angle, stretch), length: mix(REST.length, REACH.length, stretch) })
  line(ctx, shoulder, hand, '#d8362a')
  line(ctx, { x: shoulder.x, y: shoulder.y + 1 }, { x: hand.x, y: hand.y + 1 }, '#96201a')
  fillRect(ctx, '#140c10', hand.x - 2, hand.y - 2, 4, 4)
  fillRect(ctx, '#fff6ea', hand.x - 1, hand.y - 1, 2, 2)
  return hand
}

function drawShine(ctx: Ctx, { x, y }: Point, age: number): void {
  ctx.globalAlpha = Math.max(0, 1 - age)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const reach = 5 + age * 9
    fillRect(ctx, i % 2 ? '#ffe27a' : '#d8ffe9', x + 1 + Math.cos(angle) * reach, y + 1 + Math.sin(angle) * reach, 1, 1)
  }
  ctx.globalAlpha = 1
}
