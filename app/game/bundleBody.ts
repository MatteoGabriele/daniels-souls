import type { Box } from '#engine/math'
import { boxOf } from '#engine/physics'
import type { Enemy } from './entities'
import { frameAt, LIE } from './bundleMoves'

export const PADDING_SHARE = 0.5

const LYING = { from: 4, to: 88, height: 62 }

export function isLying({ state, bundle }: Enemy): boolean {
  if (state !== 'act' || bundle?.name !== 'topple') {
    return false
  }

  const frame = frameAt(bundle.name, bundle.time)

  return frame >= LIE.from && frame <= LIE.to
}

export const isPadded = (enemy: Enemy) => enemy.boss === 'bundle' && !isLying(enemy)

export function hitBoxOf(enemy: Enemy): Box {
  if (!isLying(enemy)) {
    return boxOf(enemy)
  }

  const ends = [enemy.x + enemy.facing * LYING.from, enemy.x + enemy.facing * LYING.to]

  return {
    left: Math.min(...ends),
    top: enemy.y - LYING.height,
    right: Math.max(...ends),
    bottom: enemy.y,
  }
}
