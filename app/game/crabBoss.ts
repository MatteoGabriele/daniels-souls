import { clamp } from '#engine/math'
import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { isLastBlow, lungeToward, SMASH, strikeElapsed, strikingClaws } from './crabSmash'
import { hasWokenUp } from './crabNap'
import { revUp, runSprint, startSprint } from './crabSprint'
import { landHop, ROAM, startThrow, swingSlab, windUpSlab } from './crabThrow'
import { enemyPace } from './difficulty'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { groundImpact, type Impact } from './impact'
import { stepBody } from './physics'
import type { World } from './world'

const WALK_SPEED = 44
const SCURRY_SPEED = 92
const HOP_OUT = -375
const THREAT_TIME = 1.1
const FIRST_PAUSE = 0.6
const THROW_PAUSE = 0.7
const WAKE_PAUSE = 0.5
const CHASE_LIMIT = 2
const REACH = { near: 34, strikeFrom: 60 }
const AIM_LOCK = 0.2
const CLAW_HALF = 13
const CLAW_HEIGHT = 24
const DAMAGE = { single: 1, double: 2 }
const LIGHT_BLOW: Impact = { radius: 7, chunks: 14, dust: 10, fallingRocks: 0, shake: 6 }
const HEAVY_BLOW: Impact = { radius: 11, chunks: 24, dust: 18, fallingRocks: 0, shake: 10 }

export type CrabMove = 'smash' | 'throw' | 'sprint'

const isAngry = (enemy: Enemy) => enemy.health < enemy.maxHealth / 2

export function updateCrabBoss(world: World, enemy: Enemy, dt: number): void {
  const { player, save } = world
  const dx = player.x - enemy.x
  const rage = isAngry(enemy) ? 0.75 : 1
  const pace = rage / enemyPace(save.cycle)

  switch (enemy.state) {
    case 'drop':
      if (enemy.animTime < 0.05) {
        enemy.vy = HOP_OUT
      } else if (enemy.onGround) {
        land(world, enemy)
      }

      break
    case 'speak':
      enemy.facing = Math.sign(dx) || 1
      enemy.vx = 0

      if (enemy.timer <= 0) {
        rest(enemy, FIRST_PAUSE)
      }

      break
    case 'walk':
      walk(enemy, dx)

      if (enemy.cooldown > 0) {
        break
      }

      if (enemy.nextMove === 'sprint') {
        const sprintCount = isAngry(enemy) ? 2 : 1

        startSprint(enemy, sprintCount)
      } else if (enemy.nextMove === 'throw' || enemy.cooldown < -CHASE_LIMIT) {
        const throwCount = isAngry(enemy) ? 3 : 2

        startThrow(enemy, player.x, throwCount)
      } else if (Math.abs(dx) < REACH.strikeFrom) {
        startSmash(enemy, pace)
      }

      break
    case 'chargeWindup':
      enemy.vx = 0

      if (enemy.timer > AIM_LOCK) {
        aim(enemy, dx)
      }

      if (enemy.timer > 0) {
        break
      }

      enemy.struckPlayer = false

      const recoveryTime = isLastBlow(enemy) ? SMASH.stuck : SMASH.link

      setState(enemy, 'charge', recoveryTime, sounds.clawSwing)

      break
    case 'charge':
      strike(world, enemy, pace)

      break
    case 'hop':
      if (enemy.onGround) {
        landHop(world, enemy)
      }

      break
    case 'tossWindup':
      windUpSlab(world, enemy, dt)

      break
    case 'toss':
      if (!swingSlab(world, enemy)) {
        break
      }

      enemy.nextMove = 'sprint'
      rest(enemy, THROW_PAUSE * pace)

      break
    case 'sprintWindup':
      revUp(world, enemy, dt)

      break
    case 'sprint':
      runSprint(world, enemy, dt)

      break
    case 'nap':
      enemy.vx = 0

      if (!hasWokenUp(enemy)) {
        break
      }

      sounds.clawSnap()
      enemy.nextMove = 'smash'
      rest(enemy, WAKE_PAUSE * pace)

      break
    case 'burst':
      enemy.vx = 0

      break
    default:
      enemy.vx = 0

      if (enemy.timer <= 0) {
        rest(enemy, (0.5 + Math.random() * 0.6) * pace)
      }
  }

  stepBody(enemy, dt, world.blocked)

  if (enemy.onGround) {
    enemy.spin += Math.abs(enemy.vx) * dt
  }

  enemy.x = clamp(enemy.x, ROAM.left, ROAM.right)
}

function land(world: World, enemy: Enemy): void {
  groundImpact(world, enemy.x, enemy.y, LIGHT_BLOW)

  const threatTime = world.save.speedrun ? 0 : THREAT_TIME

  setState(enemy, 'speak', threatTime, sounds.slam)
}

function rest(enemy: Enemy, cooldown: number): void {
  enemy.state = 'walk'
  enemy.smash = undefined
  enemy.toss = undefined
  enemy.cooldown = cooldown
}

function walk(enemy: Enemy, dx: number): void {
  const gap = Math.abs(dx)

  enemy.facing = Math.sign(dx) || 1

  if (gap < REACH.near) {
    enemy.vx = 0

    return
  }

  const speed = gap > REACH.strikeFrom ? SCURRY_SPEED : WALK_SPEED

  enemy.vx = enemy.facing * speed
}

function pickBlows(enemy: Enemy): number {
  if (isAngry(enemy)) {
    return 3
  }

  return Math.random() < 0.55 ? 1 : 2
}

function startSmash(enemy: Enemy, pace: number): void {
  enemy.smash = { blow: 1, blows: pickBlows(enemy), lunge: 0 }
  enemy.nextMove = 'throw'
  setState(enemy, 'chargeWindup', SMASH.windup * Math.max(0.8, pace), sounds.clawRaise)
}

function aim(enemy: Enemy, dx: number): void {
  if (!enemy.smash) {
    return
  }

  if (enemy.smash.blow === 1) {
    enemy.facing = Math.sign(dx) || enemy.facing
  }

  enemy.smash.lunge = lungeToward(enemy, dx * enemy.facing)
}

function strike(world: World, enemy: Enemy, pace: number): void {
  enemy.vx = 0

  const last = isLastBlow(enemy)

  if (!enemy.struckPlayer && strikeElapsed(enemy) >= SMASH.fall) {
    hitGround(world, enemy, last)
  }

  if (enemy.timer > 0) {
    return
  }

  if (last || !enemy.smash) {
    setState(enemy, 'recover', SMASH.open)

    return
  }

  enemy.smash.blow++
  setState(enemy, 'chargeWindup', SMASH.again * Math.max(0.85, pace), sounds.clawRaise)
}

function hitGround(world: World, enemy: Enemy, last: boolean): void {
  const { player } = world

  enemy.struckPlayer = true
  sounds.slam()

  for (const x of strikingClaws(enemy)) {
    const blow = last ? HEAVY_BLOW : LIGHT_BLOW

    groundImpact(world, x, enemy.y, blow)

    if (Math.abs(player.x - x) < CLAW_HALF && player.y > enemy.y - CLAW_HEIGHT) {
      const damage = last ? DAMAGE.double : DAMAGE.single

      hurtPlayer(world, enemy.x, damage)
    }
  }
}
