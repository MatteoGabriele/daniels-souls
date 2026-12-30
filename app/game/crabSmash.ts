import type { Enemy } from './entities'

type Strike = 'far' | 'near' | 'both'

export interface Smash {
  blow: number
  blows: number
  lunge: number
}

export const SMASH = { windup: 0.85, again: 0.42, fall: 0.11, stuck: 0.6, link: 0.3, open: 1.2 }

const REACH = { far: 43, near: 23 }
const LUNGE = { least: -8, most: 12 }
const RETURN_SHARE = 0.4

const clamp = (value: number, least = 0, most = 1) => Math.max(least, Math.min(most, value))

export const isLastBlow = ({ smash }: Enemy) => !smash || smash.blow >= smash.blows

export function strikeOf(enemy: Enemy): Strike {
  if (isLastBlow(enemy)) {
    return 'both'
  }

  if ((enemy.smash?.blow ?? 1) % 2 === 1) {
    return 'far'
  }

  return 'near'
}

function reachOf(enemy: Enemy): number {
  const strike = strikeOf(enemy)

  if (strike === 'both') {
    return (REACH.near + REACH.far) / 2
  }

  return REACH[strike]
}

export function lungeToward(enemy: Enemy, distance: number): number {
  return clamp(distance - reachOf(enemy), LUNGE.least, LUNGE.most)
}

export function strikingClaws(enemy: Enemy): number[] {
  const strike = strikeOf(enemy)
  const reaches = strike === 'both' ? [REACH.near, REACH.far] : [REACH[strike]]

  return reaches.map((reach) => enemy.x + enemy.facing * (reach + (enemy.smash?.lunge ?? 0)))
}

export const strikeElapsed = (enemy: Enemy) => {
  const strikeTime = isLastBlow(enemy) ? SMASH.stuck : SMASH.link

  return strikeTime - enemy.timer
}

export const isLifting = ({ timer }: Enemy) => timer / SMASH.open < RETURN_SHARE

export function bodyLunge(enemy: Enemy): number {
  const { state, timer, facing, smash } = enemy

  if (!smash) {
    return 0
  }

  if (state === 'charge') {
    return facing * smash.lunge * clamp(strikeElapsed(enemy) / SMASH.fall)
  }

  if (state === 'recover') {
    return facing * smash.lunge * clamp(timer / SMASH.open / RETURN_SHARE)
  }

  return 0
}
