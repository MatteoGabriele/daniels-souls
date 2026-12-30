import type { Enemy } from './entities'

const SPACING = 14
const LEVEL = 16
const CROWDED_PACE = 0.35

function isAhead(enemy: Enemy, other: Enemy, otherIsFirst: boolean): boolean {
  const gap = (other.x - enemy.x) * enemy.facing

  return gap < SPACING && (gap > 0 || (gap === 0 && otherIsFirst))
}

export function crowdPace(enemies: Enemy[], enemy: Enemy): number {
  const own = enemies.indexOf(enemy)

  const crowded = enemies.some((other, i) => {
    return (
      other !== enemy &&
      other.kind === 'agent' &&
      other.onGround &&
      other.state !== 'dormant' &&
      Math.abs(other.y - enemy.y) < LEVEL &&
      isAhead(enemy, other, i < own)
    )
  })

  return crowded ? CROWDED_PACE : 1
}
