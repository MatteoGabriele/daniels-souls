import { BREAKABLES, isBroken, type BreakableId } from '../breakables'
import { context2d, fillRect } from '../pixel'
import type { RelicId } from '../state'
import type { World } from '../world'
import { drawCeilingPanel } from './ceilingPanel'
import { drawDoorLights } from './doorways'
import { drawTankWater } from './foundry/stages'
import { bakeRelic } from './relics'

type Ctx = CanvasRenderingContext2D

const JOLT_TIME = 0.15
const keepColor = (color: string) => color
const relicsInWater = new Map<RelicId, HTMLCanvasElement>()

interface RelicTank {
  id: BreakableId
  relic: RelicId
  scale: number
  drift?: { x: number; y: number }
  tint?: string
}

const RELIC_TANKS: RelicTank[] = [
  { id: 'tank', relic: 'mug', scale: 0.94 },
  { id: 'duckTank', relic: 'backupDuck', scale: 0.94, drift: { x: 2, y: 7 }, tint: 'rgba(26,116,132,.4)' },
]

export function drawBreakables(ctx: Ctx, world: World): void {
  drawPizzaTower(ctx, world)
  drawCeilingPanel(ctx, world, joltOf(world, 'ceilingPanel'))
  for (const tank of RELIC_TANKS) drawRelicTank(ctx, world, tank)
  drawDoorLights(ctx, world.clock)
}

function joltOf(world: World, id: BreakableId): number {
  return world.clock - world.cracks[id].joltAt < JOLT_TIME ? 1 : 0
}

function drawPizzaTower(ctx: Ctx, world: World): void {
  const { x, y } = BREAKABLES.pizza
  if (isBroken(world, 'pizza')) {
    fillRect(ctx, '#6a5438', x - 9, y - 2, 13, 2)
    fillRect(ctx, '#7a6242', x - 2, y - 4, 12, 2)
    return
  }
  const { hits } = world.cracks.pizza
  const jolt = joltOf(world, 'pizza')
  for (let i = 0; i < 6; i++) {
    const shift = ((i * 3) % 4) - 1 + jolt * (i % 2) + (i > 3 ? hits * 2 : 0)
    fillRect(ctx, '#5a4830', x - 7 + shift, y - 3 - i * 3, 14, 3)
    fillRect(ctx, '#7a6242', x - 7 + shift, y - 3 - i * 3, 14, 1)
    fillRect(ctx, '#7a2028', x - 2 + shift, y - 2 - i * 3, 4, 1)
  }
  const peeking = world.clock % 5 > 4.2
  if (peeking) fillRect(ctx, '#ffd84a', x - 8, y - 8, 2, 2)
}

function bakeInWater(relic: RelicId, tint?: string): HTMLCanvasElement {
  const canvas = bakeRelic(relic)
  if (!tint) return canvas
  const ctx = context2d(canvas)
  ctx.globalCompositeOperation = 'source-atop'
  fillRect(ctx, tint, 0, 0, canvas.width, canvas.height)
  return canvas
}

function drawRelicTank(ctx: Ctx, world: World, { id, relic, scale, drift, tint }: RelicTank): void {
  const { x, y, height } = BREAKABLES[id]
  if (isBroken(world, id)) {
    fillRect(ctx, '#5a6a74', x - 10, y - 3, 20, 3)
    for (const dx of [-8, -4, 3, 7]) fillRect(ctx, '#a8d8e0', x + dx, y - 6 + (dx % 3), 1, 4)
    return
  }
  const content = relicsInWater.get(relic) ?? bakeInWater(relic, tint)
  relicsInWater.set(relic, content)
  drawTankWater(ctx, { x: x + joltOf(world, id), floor: y, scale, phase: 2, drift }, content, keepColor, world.clock)
  for (let i = 0; i < world.cracks[id].hits * 4; i++) fillRect(ctx, '#ffffff', x - 5 + i, y - Math.round(height * 0.65) + ((i * 5) % 7), 1, 2)
}
