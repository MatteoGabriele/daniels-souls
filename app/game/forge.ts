import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { floorY } from './level'
import type { World } from './world'

const COL = 219

export const FORGE = {
  floor: floorY(COL),
  anvilX: COL * TILE + 28,
  hammerX: COL * TILE + 17,
  hearthX: COL * TILE + 52,
  bellowsX: COL * TILE + 84,
}

export const HAMMER = { period: 0.95, strike: 0.62 }

const HEARING = 170

export const hammerPhase = (clock: number) => (clock / HAMMER.period) % 1

export function updateForge(world: World, dt: number): void {
  const before = hammerPhase(world.clock - dt)
  const now = hammerPhase(world.clock)
  const struck = before < HAMMER.strike && now >= HAMMER.strike
  const distance = Math.abs(world.player.x - FORGE.anvilX)

  if (struck && distance < HEARING) {
    sounds.anvil(1 - distance / HEARING)
  }
}
