import { shareBetween } from '#engine/math'
import { sounds } from './audio/sounds'
import type { Player } from './entities'

export const HEAL_TIME = 0.9
export const POP_AT = 0.16
export const DRINK_START = 0.26
export const HEAL_AT = 0.32
export const DRINK_END = 0.68
const GULPS = [HEAL_AT, 0.44, 0.56]

export const healElapsed = (player: Player) => HEAL_TIME - player.healTime

export const crossed = (before: number, after: number, at: number) => before < at && after >= at

export function playDrinkSounds(before: number, after: number): void {
  if (crossed(before, after, POP_AT)) {
    sounds.uncork()
  }

  const isGulping = GULPS.some((at) => crossed(before, after, at))

  if (isGulping) {
    sounds.gulp()
  }
}

export function drinkProgress(elapsed: number): number {
  return shareBetween(elapsed, DRINK_START, DRINK_END)
}
