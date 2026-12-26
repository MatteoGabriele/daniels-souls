import { sounds } from './audio/sounds'
import { SPEECH_TIME } from './boss'
import { hurtPlayer } from './combat'
import { isLastBlow, lungeToward, SMASH, strikeElapsed, strikingClaws } from './crabSmash'
import { enemyPace } from './difficulty'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { groundImpact, type Impact } from './impact'
import { crabHall } from './level'
import { stepBody } from './physics'
import type { World } from './world'

const WALK_SPEED = 44
const SCURRY_SPEED = 92
const HOP_OUT = -375
const FIRST_PAUSE = 0.6
const REACH = { near: 34, strikeFrom: 60 }
const AIM_LOCK = 0.2
const CLAW_HALF = 13
const CLAW_HEIGHT = 24
const DAMAGE = { single: 1, double: 2 }
const LIGHT_BLOW: Impact = { radius: 7, chunks: 14, dust: 10, fallingRocks: 0, shake: 6 }
const HEAVY_BLOW: Impact = { radius: 11, chunks: 24, dust: 18, fallingRocks: 0, shake: 10 }

const isAngry = (enemy: Enemy) => enemy.health < enemy.maxHealth / 2

export function updateCrabBoss(world: World, enemy: Enemy, dt: number): void {
  const { player, save } = world
  const dx = player.x - enemy.x
  const pace = (isAngry(enemy) ? 0.75 : 1) / enemyPace(save.cycle)
  switch (enemy.state) {
    case 'drop':
      if (enemy.animTime < 0.05) enemy.vy = HOP_OUT
      else if (enemy.onGround) land(world, enemy)
      break
    case 'speak':
      enemy.facing = Math.sign(dx) || 1
      enemy.vx = 0
      if (enemy.timer <= 0) rest(enemy, FIRST_PAUSE)
      break
    case 'walk':
      walk(enemy, dx)
      if (enemy.cooldown <= 0 && Math.abs(dx) < REACH.strikeFrom) startSmash(enemy, pace)
      break
    case 'chargeWindup':
      enemy.vx = 0
      if (enemy.timer > AIM_LOCK) aim(enemy, dx)
      if (enemy.timer > 0) break
      enemy.struckPlayer = false
      setState(enemy, 'charge', isLastBlow(enemy) ? SMASH.stuck : SMASH.link, sounds.clawSwing)
      break
    case 'charge':
      strike(world, enemy, pace)
      break
    default:
      enemy.vx = 0
      if (enemy.timer <= 0) rest(enemy, (0.5 + Math.random() * 0.6) * pace)
  }
  stepBody(enemy, dt, world.blocked)
  if (enemy.onGround) enemy.spin += Math.abs(enemy.vx) * dt
  const half = enemy.width / 2
  enemy.x = Math.max(crabHall.left + half, Math.min(crabHall.right - half, enemy.x))
}

function land(world: World, enemy: Enemy): void {
  world.timers.bossBubble = SPEECH_TIME
  groundImpact(world, enemy.x, enemy.y, LIGHT_BLOW)
  setState(enemy, 'speak', world.save.speedrun ? 0 : SPEECH_TIME, sounds.slam)
}

function rest(enemy: Enemy, cooldown: number): void {
  enemy.state = 'walk'
  enemy.smash = undefined
  enemy.cooldown = cooldown
}

function walk(enemy: Enemy, dx: number): void {
  const gap = Math.abs(dx)
  enemy.facing = Math.sign(dx) || 1
  enemy.vx = gap < REACH.near ? 0 : enemy.facing * (gap > REACH.strikeFrom ? SCURRY_SPEED : WALK_SPEED)
}

function startSmash(enemy: Enemy, pace: number): void {
  const blows = isAngry(enemy) ? 3 : Math.random() < 0.55 ? 1 : 2
  enemy.smash = { blow: 1, blows, lunge: 0 }
  setState(enemy, 'chargeWindup', SMASH.windup * Math.max(0.8, pace), sounds.clawRaise)
}

function aim(enemy: Enemy, dx: number): void {
  if (!enemy.smash) return
  if (enemy.smash.blow === 1) enemy.facing = Math.sign(dx) || enemy.facing
  enemy.smash.lunge = lungeToward(enemy, dx * enemy.facing)
}

function strike(world: World, enemy: Enemy, pace: number): void {
  enemy.vx = 0
  const last = isLastBlow(enemy)
  if (!enemy.struckPlayer && strikeElapsed(enemy) >= SMASH.fall) hitGround(world, enemy, last)
  if (enemy.timer > 0) return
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
    groundImpact(world, x, enemy.y, last ? HEAVY_BLOW : LIGHT_BLOW)
    if (Math.abs(player.x - x) < CLAW_HALF && player.y > enemy.y - CLAW_HEIGHT) hurtPlayer(world, enemy.x, last ? DAMAGE.double : DAMAGE.single)
  }
}
