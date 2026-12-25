import type { World } from './world'

const CLEAR_TIME = 4

export const bossFog = (world: World) => (world.save.hordeCleared ? 0 : 1)

export function updateFog(world: World, dt: number): void {
  if (bossFog(world) === 0) world.fog = Math.max(0, world.fog - dt / CLEAR_TIME)
}
