import { defineState } from '#engine/features'
import { drawCrows } from './art/crow'
import { sounds } from './audio/sounds'
import type { GameFeature } from './feature'
import { floorY, YARD, YARD_LEFT, type Point } from './level'
import type { World } from './world'

export interface Crow extends Point {
  facing: number
  flight: number | null
}

const PERCHES: Point[] = [
  { x: YARD_LEFT + 152, y: floorY(YARD.left + 10) - 18 },
  { x: 4605, y: floorY(287) - 69 },
]

const SCARE = { range: 34, height: 90 }
const SPEED = { x: 74, y: 52 }
const SKY_LIMIT = -20

const flock = defineState((): Crow[] =>
  PERCHES.map((perch) => ({ ...perch, facing: -1, flight: null })),
)

export const crowsFeature: GameFeature = {
  name: 'crows',
  reset: flock.reset,
  update: { play: updateCrows },
  draw: { doors: (ctx, world) => drawCrows(ctx, flock.of(world), world.clock) },
}

const isScared = (crow: Crow, { x, y }: Point) =>
  Math.abs(crow.x - x) < SCARE.range && Math.abs(crow.y - y) < SCARE.height

function updateCrows(world: World, dt: number): void {
  const crows = flock.of(world)

  for (const crow of crows) {
    if (crow.flight === null) {
      if (!isScared(crow, world.player)) {
        continue
      }

      crow.flight = 0
      crow.facing = Math.sign(crow.x - world.player.x) || 1
      sounds.crow()
    }

    crow.flight += dt
    crow.x += crow.facing * SPEED.x * dt
    crow.y -= SPEED.y * dt * Math.min(1, crow.flight * 3)
  }

  flock.set(
    world,
    crows.filter((crow) => crow.y > SKY_LIMIT),
  )
}
