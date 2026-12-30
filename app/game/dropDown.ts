import { sounds } from './audio/sounds'
import { dropCat } from './catDrop'
import { DROP_NUDGE, isOnPlatform } from './physics'
import type { World } from './world'

export function dropDown(world: World): boolean {
  const player = world.player

  if (!player.onGround || player.healTime > 0 || player.dashTime > 0 || player.stunned > 0) {
    return false
  }

  if (!isOnPlatform(player, world.blocked)) {
    return false
  }

  dropCat(world)
  world.tips.drop = true

  Object.assign(player, {
    y: player.y + DROP_NUDGE,
    vy: 0,
    onGround: false,
    coyoteTime: 0,
    jumpBuffer: 0,
  })

  sounds.jump()

  return true
}
