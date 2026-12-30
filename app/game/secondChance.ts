import { sounds } from './audio/sounds'
import { maxHealth } from './state'
import { burst, showToast, type World } from './world'

export const RESCUE_TIME = 1.4
const SHIELD_TIME = 2
const RESCUE_FREEZE = 0.3
const GOLD = '#ffe27a'

export function losePlayer(world: World): void {
  if (world.player.duckReady) {
    rescuePlayer(world)
  } else {
    world.player.dead = true
  }
}

function rescuePlayer(world: World): void {
  const player = world.player

  player.duckReady = false
  player.health = Math.ceil(maxHealth(world.save) / 2)
  player.invulnerable = SHIELD_TIME
  world.rescue = 0
  world.freeze = RESCUE_FREEZE
  world.shake = 6
  sounds.duckSqueak()
  sounds.relic()
  burst(world, player.x, player.y - 10, GOLD, 24, 90)
  showToast(world, 'The Backup Duck saved you!')
}

export function updateRescue(world: World, dt: number): void {
  if (world.rescue === null) {
    return
  }

  world.rescue += dt

  if (world.rescue >= RESCUE_TIME) {
    world.rescue = null
  }
}
