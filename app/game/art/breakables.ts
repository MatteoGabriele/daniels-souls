import { fillRect } from '#engine/pixel'
import { BREAKABLES, isBroken, type BreakableId } from '../breakables'
import type { World } from '../world'
import { drawCeilingPanel } from './ceilingPanel'
import { drawDoorLights } from './doorways'
import { drawTankWater } from './foundry/stages'
import { bakeRelic } from './relics'

type Ctx = CanvasRenderingContext2D

const JOLT_TIME = 0.15
const keepColor = (color: string) => color
let mugInWater: HTMLCanvasElement | undefined

export function drawBreakables(ctx: Ctx, world: World): void {
  drawPizzaTower(ctx, world)
  drawCeilingPanel(ctx, world, joltOf(world, 'ceilingPanel'))
  drawMugTank(ctx, world)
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
    const untidy = ((i * 3) % 4) - 1
    const slip = i > 3 ? hits * 2 : 0
    const shift = untidy + jolt * (i % 2) + slip

    fillRect(ctx, '#5a4830', x - 7 + shift, y - 3 - i * 3, 14, 3)
    fillRect(ctx, '#7a6242', x - 7 + shift, y - 3 - i * 3, 14, 1)
    fillRect(ctx, '#7a2028', x - 2 + shift, y - 2 - i * 3, 4, 1)
  }

  const peeking = world.clock % 5 > 4.2

  if (peeking) {
    fillRect(ctx, '#ffd84a', x - 8, y - 8, 2, 2)
  }
}

function drawMugTank(ctx: Ctx, world: World): void {
  const { x, y, height } = BREAKABLES.tank

  if (isBroken(world, 'tank')) {
    fillRect(ctx, '#5a6a74', x - 10, y - 3, 20, 3)

    const mugOffsets = [-8, -4, 3, 7]

    for (const dx of mugOffsets) {
      fillRect(ctx, '#a8d8e0', x + dx, y - 6 + (dx % 3), 1, 4)
    }

    return
  }

  mugInWater ??= bakeRelic('mug')

  drawTankWater(
    ctx,
    { x: x + joltOf(world, 'tank'), floor: y, scale: 0.94, phase: 2 },
    mugInWater,
    keepColor,
    world.clock,
  )

  for (let i = 0; i < world.cracks.tank.hits * 4; i++) {
    fillRect(ctx, '#ffffff', x - 5 + i, y - Math.round(height * 0.65) + ((i * 5) % 7), 1, 2)
  }
}
