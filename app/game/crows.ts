import { sounds } from './audio/sounds'
import { floorY, YARD, YARD_LEFT, type Point } from './level'
import type { World } from './world'

export interface Crow extends Point {
  facing: number
  flight: number | null
}

const PERCHES: Point[] = [
  { x: YARD_LEFT + 166, y: floorY(YARD.left + 10) - 18 },
  { x: 4029, y: floorY(251) - 69 },
]
const SCARE = { range: 34, height: 90 }
const SPEED = { x: 74, y: 52 }
const SKY_LIMIT = -20

export const createCrows = (): Crow[] => PERCHES.map((perch) => ({ ...perch, facing: -1, flight: null }))

const isScared = (crow: Crow, { x, y }: Point) => Math.abs(crow.x - x) < SCARE.range && Math.abs(crow.y - y) < SCARE.height

export function updateCrows(world: World, dt: number): void {
  for (const crow of world.crows) {
    if (crow.flight === null) {
      if (!isScared(crow, world.player)) continue
      crow.flight = 0
      crow.facing = Math.sign(crow.x - world.player.x) || 1
      sounds.crow()
    }
    crow.flight += dt
    crow.x += crow.facing * SPEED.x * dt
    crow.y -= SPEED.y * dt * Math.min(1, crow.flight * 3)
  }
  world.crows = world.crows.filter((crow) => crow.y > SKY_LIMIT)
}
