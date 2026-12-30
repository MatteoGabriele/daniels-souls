import { clamp } from '#engine/math'
import type { World } from './world'

const FADE_TIME = 1.8

export const fogLevel = ({ save }: World) => {
  if (save.fogCleared || save.bossDefeated) {
    return 0
  }

  return 1
}

export function updateFog(world: World, dt: number): void {
  if (world.gatesClosed) {
    world.save.fogCleared = true
  }

  const step = dt / FADE_TIME
  const gap = fogLevel(world) - world.fog

  world.fog += clamp(gap, -step, step)
}
