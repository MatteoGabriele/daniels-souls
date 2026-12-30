import { sounds } from './audio/sounds'
import { pathClear } from './agentMoves'
import type { Enemy } from './entities'
import type { World } from './world'

const STUMBLE_SPEED = 30
const TURN_RATE = 1.4
const WAKE_COOLDOWN = 0.6

export function blindAgent(enemy: Enemy, time: number): void {
  enemy.state = 'blind'
  enemy.blind = time
  enemy.vx = 0
  sounds.agentMuffled()
}

export function stumble(world: World, enemy: Enemy, dt: number): void {
  if (enemy.blind <= 0) {
    enemy.state = 'chase'
    enemy.cooldown = WAKE_COOLDOWN

    return
  }

  if (!enemy.onGround) {
    return
  }

  const turn =
    enemy.hitWall !== 0 ||
    !pathClear(enemy, enemy.facing, world.blocked) ||
    Math.random() < TURN_RATE * dt

  if (turn) {
    enemy.facing = -enemy.facing
  }

  const wobble = Math.abs(Math.sin(enemy.animTime * 3.1) + Math.sin(enemy.animTime * 7.3) * 0.5)

  const canStumble = pathClear(enemy, enemy.facing, world.blocked)

  enemy.vx = canStumble ? enemy.facing * STUMBLE_SPEED * wobble : 0
}
