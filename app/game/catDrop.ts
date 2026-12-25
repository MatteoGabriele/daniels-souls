import type { Cat } from './cat'
import { startJump } from './catJump'
import { ROWS, TILE } from './constants'
import { isFloor, isOnThinPlatform } from './physics'
import type { World } from './world'

const REACH = 48
const SAME_LEVEL = 2

function hasFloorBelow(world: World, cat: Cat): boolean {
  const col = Math.floor(cat.x / TILE)
  for (let row = Math.floor((cat.y + 1) / TILE) + 1; row < ROWS; row++) {
    if (isFloor(col, row, world.blocked)) return true
  }
  return false
}

export function dropCat(world: World): void {
  const { cat, player } = world
  if (!cat || !cat.onGround || (cat.mode !== 'follow' && cat.mode !== 'idle')) return
  if (Math.abs(cat.y - player.y) > SAME_LEVEL || Math.abs(cat.x - player.x) > REACH) return
  if (isOnThinPlatform(cat, world.blocked) && hasFloorBelow(world, cat)) startJump(world, cat, 0, 0, 'follow')
}
