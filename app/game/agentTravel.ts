import type { Blocked } from '#engine/physics'
import { planMove, type Move } from './agentMoves'
import type { Enemy } from './entities'

const HOP_SPEED = 320
const LEAP_SPEED = 125
const HOP_COOLDOWN = 0.7
const STUCK_HOP = 0.4

export function travel(enemy: Enemy, speed: number, targetBelow: boolean, blocked: Blocked): Move {
  const move = planMove(enemy, enemy.facing, targetBelow, blocked)
  const canHop = enemy.hopCooldown <= 0

  const isMoving = move === 'walk' || (move === 'jump' && canHop)

  enemy.vx = isMoving ? enemy.facing * speed : 0

  if (move === 'jump' && canHop) {
    hop(enemy, LEAP_SPEED, HOP_COOLDOWN)
  } else if (canHop && move === 'walk' && enemy.stuckTime > STUCK_HOP) {
    hop(enemy, speed, HOP_COOLDOWN)
  }

  return move
}

export function steerInAir(enemy: Enemy): void {
  if (enemy.hitWall === enemy.facing) {
    enemy.vx = enemy.facing * LEAP_SPEED
  }
}

export function hop(enemy: Enemy, speed: number, rest: number): void {
  enemy.vy = -HOP_SPEED
  enemy.vx = enemy.facing * speed
  enemy.onGround = false
  enemy.hopCooldown = rest
}
