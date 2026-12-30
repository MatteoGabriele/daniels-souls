import { DRIP_GRAVITY } from './art/details/drip'
import { sounds } from './audio/sounds'
import { areaAt, ceilingLeak, looseWire } from './level'
import type { World } from './world'

export const CRACKLE_EVERY = 8.5
export const LEAK_EVERY = 4.7
const HEARING = 120
const SOFTNESS = 0.6
const FALL_TIME = Math.sqrt((2 * (ceilingLeak.floor - ceilingLeak.y)) / DRIP_GRAVITY)

const passes = (clock: number, dt: number, every: number, at = 0) =>
  Math.floor((clock - at) / every) > Math.floor((clock - dt - at) / every)

export function updateLooseWire({ player, clock }: World, dt: number): void {
  const volume = (1 - Math.abs(player.x - looseWire.x) / HEARING) * SOFTNESS

  if (volume <= 0 || areaAt(player.x) !== 'servers') {
    return
  }

  if (passes(clock, dt, CRACKLE_EVERY)) {
    sounds.wireCrackle(volume)
  }

  if (passes(clock, dt, LEAK_EVERY, FALL_TIME)) {
    sounds.waterDrop(volume)
  }
}
