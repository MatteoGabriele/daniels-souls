import { boxOf, overlaps } from '#engine/physics'
import { stopAtSewer } from './agentSignal'
import { isAwake } from './agent'
import { sounds } from './audio/sounds'
import { damageEnemy, defeatEnemy } from './combat'
import { TILE } from './constants'
import type { Enemy } from './entities'
import { isLava, LAVA_Y } from './level'
import { stepBody } from './physics'
import { hasForcePush } from './state'
import { burst, type World } from './world'

export interface Push {
  damage: number
  direction: number
  time: number
  struck: Set<Enemy>
}

const LAUNCH = { speed: 270, rise: 150 }
const CRASH_KNOCKBACK = 110
const MAX_TIME = 1.2
const DUST = '#e6edf5'
const SPARKS = { count: 12, colors: ['#ff5a4a', '#ffd070', '#fff2d8'] }

export const canPush = (world: World, enemy: Enemy) =>
  hasForcePush(world.save) && enemy.kind === 'agent' && !enemy.push

export function swingForce(world: World): void {
  const { player } = world

  sounds.forceSwing()
  world.shake = Math.max(world.shake, 2)

  for (let i = 0; i < SPARKS.count; i++) {
    world.particles.push({
      x: player.x + player.facing * 10,
      y: player.y - 11 + (Math.random() - 0.5) * 10,
      vx: player.facing * (70 + Math.random() * 130),
      vy: (Math.random() - 0.5) * 70,
      life: 0.15 + Math.random() * 0.2,
      color: SPARKS.colors[i % SPARKS.colors.length] ?? DUST,
      gravity: 0,
      floor: null,
      size: 1,
    })
  }
}

export function pushEnemy(world: World, enemy: Enemy, damage: number, direction: number): void {
  enemy.push = { damage, direction, time: 0, struck: new Set([enemy]) }

  Object.assign(enemy, {
    state: 'hurt',
    timer: 0,
    flash: 0.12,
    facing: -direction,
    vx: direction * LAUNCH.speed,
    vy: -LAUNCH.rise,
    onGround: false,
  })

  world.freeze = Math.max(world.freeze, 0.08)
  world.shake = Math.max(world.shake, 4)
  burst(world, enemy.x, enemy.y - enemy.height * 0.6, DUST, 12, 130)
  sounds.forcePush()
}

export function updatePush(world: World, enemy: Enemy, push: Push, dt: number): void {
  push.time += dt
  enemy.vx = push.direction * LAUNCH.speed

  const startX = enemy.x

  stepBody(enemy, dt, world.blocked)
  stopAtSewer(enemy, startX, false)
  burst(world, enemy.x - push.direction * 5, enemy.y - enemy.height * Math.random(), DUST, 1, 15)

  const overLava = isLava(Math.floor(enemy.x / TILE))

  if (overLava && enemy.y > LAVA_Y) {
    enemy.push = null
    sounds.lavaBurn()
    defeatEnemy(world, enemy, push.direction)

    return
  }

  crashIntoOthers(world, enemy, push)

  if (enemy.onGround || (enemy.hitWall !== 0 && !overLava) || push.time > MAX_TIME) {
    land(world, enemy, push)
  }
}

function crashIntoOthers(world: World, enemy: Enemy, push: Push): void {
  for (const other of world.enemies) {
    if (
      other.dead ||
      other.push ||
      !isAwake(other) ||
      push.struck.has(other) ||
      !overlaps(boxOf(enemy), boxOf(other))
    ) {
      continue
    }

    push.struck.add(other)
    damageEnemy(world, other, push.damage, push.direction, CRASH_KNOCKBACK)
  }
}

function land(world: World, enemy: Enemy, push: Push): void {
  enemy.push = null
  damageEnemy(world, enemy, push.damage, push.direction, 0)
}
