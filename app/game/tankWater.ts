import { isTankEmpty } from './crabTank'
import { crabPerch, crabTank } from './level'
import type { World } from './world'

export const FULL_WATER = crabTank.top + 6
export const LOW_WATER = crabPerch.y - 26

const DRAIN_TIME = 0.7
const SWELL = { height: 0.7, rate: 2.2 }

function drainShare({ clock, tankGlass }: World): number {
  if (tankGlass.brokenAt === null) {
    return 1
  }

  return Math.min(1, (clock - tankGlass.brokenAt) / DRAIN_TIME)
}

export const waterLevel = (world: World): number => {
  if (isTankEmpty(world)) {
    return Math.round(FULL_WATER + (LOW_WATER - FULL_WATER) * drainShare(world))
  }

  return FULL_WATER
}

export const swellAt = (x: number, clock: number) =>
  Math.round(Math.sin(clock * SWELL.rate + x * 0.1) * SWELL.height)
