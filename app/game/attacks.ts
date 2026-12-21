import type { Attack, Player } from './entities'
import type { Box } from './physics'
import type { SaveState } from './state'

export interface AttackStyle {
  durations: readonly number[]
  strikeFrom: number
  strikeTo: number
  damage: number
  knockback: number
  finisherKnockback: number
  box: (player: Player) => Box
}

const PUNCH: AttackStyle = {
  durations: [0.22, 0.22, 0.3],
  strikeFrom: 0.18,
  strikeTo: 0.6,
  damage: 1,
  knockback: 90,
  finisherKnockback: 160,
  box: (player) => {
    const front = player.facing > 0 ? player.x : player.x - 18
    return { left: front, top: player.y - 17, right: front + 18, bottom: player.y - 4 }
  },
}

export const SWORD: AttackStyle = {
  durations: [0.3, 0.3, 0.46],
  strikeFrom: 0.28,
  strikeTo: 0.62,
  damage: 2,
  knockback: 150,
  finisherKnockback: 250,
  box: (player) => {
    const front = player.facing > 0 ? player.x - 4 : player.x - 30
    return { left: front, top: player.y - 36, right: front + 34, bottom: player.y }
  },
}

export const attackStyle = (save: SaveState) => (save.hasSword ? SWORD : PUNCH)

export function attackProgress(attack: Attack): number {
  return Math.min(1, Math.max(0, 1 - attack.timeLeft / attack.duration))
}
