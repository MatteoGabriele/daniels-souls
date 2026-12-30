import type { Blocked, Body } from '#engine/physics'
import { TILE } from './constants'
import { isOutOfSignal } from './agentSignal'
import type { Enemy } from './entities'
import { isSolid } from './physics'
import type { World } from './world'

export interface Reach {
  range: number
  up: number
  down: number
}

const EYE_HEIGHT = 17
const LOOK_STEP = 4
const MEMORY = 0.6

export const WAKE: Reach = { range: 84, up: 30, down: 40 }
export const SPOT: Reach = { range: 150, up: 56, down: 60 }
const CHASE: Reach = { range: 300, up: 56, down: 110 }

export function hasLineOfSight(from: Body, to: Body, blocked: Blocked): boolean {
  const startY = from.y - EYE_HEIGHT
  const dx = to.x - from.x
  const dy = to.y - EYE_HEIGHT - startY
  const steps = Math.ceil(Math.hypot(dx, dy) / LOOK_STEP)

  for (let i = 1; i < steps; i++) {
    const x = from.x + (dx * i) / steps
    const y = startY + (dy * i) / steps

    if (isSolid(Math.floor(x / TILE), Math.floor(y / TILE), blocked)) {
      return false
    }
  }

  return true
}

export function canSee({ player, blocked }: World, enemy: Enemy, reach: Reach): boolean {
  if (isOutOfSignal(player.x)) {
    return false
  }

  const dy = player.y - enemy.y

  if (Math.abs(player.x - enemy.x) > reach.range || dy < -reach.up || dy > reach.down) {
    return false
  }

  return hasLineOfSight(enemy, player, blocked)
}

export function trackPlayer(world: World, enemy: Enemy, dt: number): void {
  const noticesPlayer = enemy.hunting || canSee(world, enemy, CHASE)

  enemy.unseenTime = noticesPlayer ? 0 : enemy.unseenTime + dt

  if (remembersPlayer(enemy)) {
    enemy.lastSeenX = world.player.x
  }
}

export function alertEnemy(world: World, enemy: Enemy): void {
  enemy.unseenTime = 0
  enemy.lastSeenX = world.player.x
}

export const remembersPlayer = (enemy: Enemy) => enemy.unseenTime < MEMORY
