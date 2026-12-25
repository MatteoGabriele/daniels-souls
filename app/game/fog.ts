import type { World } from './world'

const FADE_TIME = 1.8

export const fogLevel = ({ save }: World) => (save.fogCleared || save.bossDefeated ? 0 : 1)

export function updateFog(world: World, dt: number): void {
  if (world.gatesClosed) world.save.fogCleared = true
  const step = dt / FADE_TIME
  const gap = fogLevel(world) - world.fog
  world.fog += Math.max(-step, Math.min(step, gap))
}
