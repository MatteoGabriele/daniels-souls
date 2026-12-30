import { sounds } from './audio/sounds'
import { losePlayer } from './secondChance'
import { burst, type World } from './world'

export function fallBackToSafety(world: World): void {
  const player = world.player

  player.health -= 1
  player.lockedDirection = Math.sign(player.vx) || player.facing
  player.x = player.safeSpot.x
  player.y = player.safeSpot.y
  player.vx = 0
  player.vy = 0
  player.invulnerable = 1.2
  player.attack = null
  player.dashTime = 0
  world.shake = 4
  sounds.hurt()

  if (player.health <= 0) {
    losePlayer(world)
  }

  if (!player.dead) {
    burst(world, player.x, player.y - 9, '#d8d0e8', 14, 50)
  }
}
