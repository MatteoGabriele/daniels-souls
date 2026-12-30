import { isScraper } from './agentModels'
import { alertEnemy } from './agentSenses'
import { openDoor } from './doorSwing'
import type { Enemy } from './entities'
import type { Point } from './level'
import type { World } from './world'

export interface Follower {
  enemy: Enemy
  exit: Point
  time: number
}

const CHASING: Enemy['state'][] = ['chase', 'windup', 'charge', 'recover', 'hurt']
const RANGE = 160
const HEIGHT = 40
const LIMIT = 3
const FIRST_WAIT = 1.6
const GAP = 0.7
const WAKE_PAUSE = 0.7

function isChasing(enemy: Enemy, door: Point): boolean {
  if (
    enemy.kind !== 'agent' ||
    enemy.dead ||
    isScraper(enemy.model) ||
    !CHASING.includes(enemy.state)
  ) {
    return false
  }

  return Math.abs(enemy.x - door.x) < RANGE && Math.abs(enemy.y - door.y) < HEIGHT
}

export function gatherFollowers(world: World, door: Point, exit: Point): void {
  const distanceTo = (enemy: Enemy) => Math.abs(enemy.x - door.x)
  const chasing = world.enemies.filter((enemy) => isChasing(enemy, door))
  const nearestFirst = chasing.sort((a, b) => distanceTo(a) - distanceTo(b))
  const chasers = nearestFirst.slice(0, LIMIT)

  world.enemies = world.enemies.filter((enemy) => !chasers.includes(enemy))
  chasers.forEach((enemy, i) => world.followers.push({ enemy, exit, time: FIRST_WAIT + i * GAP }))
}

export function updateFollowers(world: World, dt: number): void {
  for (const follower of world.followers) {
    follower.time -= dt

    if (follower.time <= 0) {
      arrive(world, follower)
    }
  }

  world.followers = world.followers.filter((follower) => follower.time > 0)
}

function arrive(world: World, { enemy, exit }: Follower): void {
  Object.assign(enemy, {
    x: exit.x,
    y: exit.y,
    vx: 0,
    vy: 0,
    state: 'chase',
    cooldown: WAKE_PAUSE,
    stuckTime: 0,
    onGround: true,
    push: null,
    post: { ...exit },
  })

  alertEnemy(world, enemy)
  enemy.facing = Math.sign(world.player.x - exit.x) || 1
  world.enemies.push(enemy)
  openDoor(world, exit.x)
}
