import { clamp } from '#engine/math'
import type { Box } from '#engine/math'
import type { Attack, Player } from './entities'
import type { SaveState } from './state'

export interface AttackStyle {
  durations: readonly number[]
  strikeFrom: number
  strikeTo: number
  damage: number
  knockback: number
  finisherKnockback: number
  lunge: number
  box: (player: Player) => Box
}

export const PUNCH: AttackStyle = {
  durations: [0.22, 0.22, 0.3],
  strikeFrom: 0.18,
  strikeTo: 0.6,
  damage: 1,
  knockback: 90,
  finisherKnockback: 160,
  lunge: 40,

  box: (player) => {
    const front = player.facing > 0 ? player.x : player.x - 18

    return { left: front, top: player.y - 17, right: front + 18, bottom: player.y - 4 }
  },
}

export const SWORD: AttackStyle = {
  durations: [0.34, 0.32, 0.58],
  strikeFrom: 0.36,
  strikeTo: 0.58,
  damage: 2,
  knockback: 150,
  finisherKnockback: 250,
  lunge: 90,

  box: (player) => {
    let front: number

    if (player.facing > 0) {
      front = player.x - 4
    } else {
      front = player.x - 32
    }

    return { left: front, top: player.y - 38, right: front + 36, bottom: player.y + 2 }
  },
}

export const FOLLOW_END = 0.8

export const attackStyle = (save: SaveState) => (save.hasSword ? SWORD : PUNCH)

export function attackProgress(attack: Attack): number {
  return clamp(1 - attack.timeLeft / attack.duration)
}
