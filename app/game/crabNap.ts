import { clamp } from '#engine/math'
import { sounds } from './audio/sounds'
import { setState } from './enemies'
import type { Enemy } from './entities'

const NAP_TIME = 2.4
export const SHELL_SHARE = 0.35
const WAKE_SHARE = 1 / 3

export const isNapping = ({ state }: Enemy) => state === 'nap'

export const napShare = ({ timer }: Enemy) => clamp(1 - timer / NAP_TIME)

export function startNap(enemy: Enemy): void {
  enemy.napHealth = enemy.health
  setState(enemy, 'nap', NAP_TIME, sounds.crabSnore)
}

export function hasWokenUp({ timer, health, maxHealth, napHealth = health }: Enemy): boolean {
  return timer <= 0 || napHealth - health >= maxHealth * WAKE_SHARE
}
