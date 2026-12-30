import { standsAtPost } from './agentModels'
import { alertEnemy, canSee, SPOT } from './agentSenses'
import { crowdPace } from './agentSpacing'
import { steerInAir, travel } from './agentTravel'
import { sounds } from './audio/sounds'
import { TILE } from './constants'
import { setState } from './enemies'
import type { Enemy } from './entities'
import type { World } from './world'

const SEARCH_TIME = 2
const LOOK_TIME = 0.5
const RETURN_TIME = 14
const RETURN_SPEED = 30
const ARRIVE = 4
const STUCK_LIMIT = 1.2
const SPOT_PAUSE = 0.35

export function startSearch(enemy: Enemy): void {
  enemy.vx = 0
  enemy.stuckTime = 0
  setState(enemy, 'search', SEARCH_TIME)
}

export function startReturn(enemy: Enemy): void {
  enemy.stuckTime = 0
  setState(enemy, 'return', RETURN_TIME)
}

export function spotPlayer(world: World, enemy: Enemy): boolean {
  if (!canSee(world, enemy, SPOT)) {
    return false
  }

  alertEnemy(world, enemy)
  enemy.cooldown = Math.max(enemy.cooldown, SPOT_PAUSE)
  enemy.stuckTime = 0
  setState(enemy, 'chase', 0, sounds.agentPing)

  return true
}

export function search(world: World, enemy: Enemy, dt: number): void {
  if (!enemy.onGround) {
    return
  }

  enemy.vx = 0

  if (spotPlayer(world, enemy)) {
    return
  }

  if (Math.floor(enemy.timer / LOOK_TIME) !== Math.floor((enemy.timer + dt) / LOOK_TIME)) {
    enemy.facing = -enemy.facing
  }

  if (enemy.timer <= 0) {
    startReturn(enemy)
  }
}

export function returnToPost(world: World, enemy: Enemy): void {
  if (!enemy.onGround) {
    steerInAir(enemy)

    return
  }

  if (spotPlayer(world, enemy)) {
    return
  }

  const dx = enemy.post.x - enemy.x

  if (Math.abs(dx) < ARRIVE || enemy.timer <= 0 || enemy.stuckTime > STUCK_LIMIT) {
    settle(enemy)

    return
  }

  enemy.facing = Math.sign(dx)

  travel(
    enemy,
    RETURN_SPEED * crowdPace(world.enemies, enemy),
    enemy.post.y - enemy.y > TILE,
    world.blocked,
  )
}

function settle(enemy: Enemy): void {
  enemy.vx = 0
  enemy.stuckTime = 0

  const nextState = standsAtPost(enemy.model) ? 'dormant' : 'walk'

  setState(enemy, nextState, 0)
}
