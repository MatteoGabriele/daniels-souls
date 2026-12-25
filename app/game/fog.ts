import type { World } from './world'

const HORDE_FOG = 0.7
const FADE_TIME = 1.8

export function fogLevel({ save, horde, gatesClosed }: World): number {
  if (save.hordeCleared) return 0
  if (horde) return HORDE_FOG
  return gatesClosed ? 0 : 1
}

export function updateFog(world: World, dt: number): void {
  const step = dt / FADE_TIME
  const gap = fogLevel(world) - world.fog
  world.fog += Math.max(-step, Math.min(step, gap))
}
