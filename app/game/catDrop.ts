import { startJump } from './catJump'
import { hasFloorBelow, isOnPlatform } from './physics'
import type { World } from './world'

const REACH = 48
const SAME_LEVEL = 2

export function dropCat(world: World): void {
  const { cat, player } = world

  if (!cat || !cat.onGround || (cat.mode !== 'follow' && cat.mode !== 'idle')) {
    return
  }

  if (Math.abs(cat.y - player.y) > SAME_LEVEL || Math.abs(cat.x - player.x) > REACH) {
    return
  }

  if (isOnPlatform(cat, world.blocked) && hasFloorBelow(cat, world.blocked)) {
    startJump(world, cat, 0, 0, 'follow')
  }
}
