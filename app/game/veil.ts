import { sounds } from './audio/sounds'
import type { SaveState } from './state'
import type { World } from './world'

export const FALL_TIME = 0.62
const SETTLED = 10

export const createVeil = (save: SaveState): number => (save.veilDown ? SETTLED : 0)

export const isVentClear = (world: World) => world.veilTime > FALL_TIME

export function dropVeil(world: World): void {
  world.save.veilDown = true
  world.veilTime = Number.EPSILON
  sounds.clothFall()
}

export function updateVeil(world: World, dt: number): void {
  if (world.veilTime > 0) {
    world.veilTime = Math.min(SETTLED, world.veilTime + dt)
  }
}
