import { clamp } from '#engine/math'
import { boxOf, overlaps } from '#engine/physics'
import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { BOSS_CHARGE_TIME } from './constants'
import { enemyPace } from './difficulty'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { stepBody } from './physics'
import { BOSS_QUAKE, groundImpact } from './impact'
import { throwPullRequestVolley } from './shots'
import type { World } from './world'

const HOP_SPEED = -300
const ROLL_SPEED = 175
const ROLL_SPIN = ROLL_SPEED / 32
const ROLL_BODY = { width: 30, height: 38 }
const IDLE_SPIN = 0.8
const HOP_SPIN = 6
const SPEECH_TIME = 3.4
const FIRST_PAUSE = 0.7

export function updateBoss(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const rage = enemy.health < enemy.maxHealth / 2 ? 0.65 : 1
  const pace = rage / enemyPace(world.save.cycle)

  switch (enemy.state) {
    case 'drop':
      if (enemy.onGround) {
        land(world, enemy)
        speak(world, enemy)
      }

      break
    case 'speak':
      enemy.facing = Math.sign(dx) || 1
      enemy.vx = 0

      if (enemy.timer <= 0) {
        enemy.state = 'walk'
        enemy.cooldown = FIRST_PAUSE
      }

      break
    case 'walk':
      enemy.facing = Math.sign(dx) || 1
      enemy.vx = enemy.facing * 26

      if (enemy.cooldown <= 0) {
        chooseAttack(enemy, Math.abs(dx))
      }

      break
    case 'slamWindup':
      enemy.vx = 0

      if (enemy.timer <= 0) {
        setState(enemy, 'hop', 2)
        enemy.vy = HOP_SPEED
        enemy.vx = clamp(dx * 1.2, -90, 90)
      }

      break
    case 'hop':
      if (enemy.onGround && enemy.vy >= 0) {
        enemy.vx = 0
        setState(enemy, 'recover', 0.8)
        quake(world, enemy)

        if (Math.abs(player.x - enemy.x) < 40 && Math.abs(player.y - enemy.y) < 50) {
          hurtPlayer(world, enemy.x, 2)
        }
      }

      break
    case 'tossWindup':
      enemy.vx = 0

      if (enemy.timer <= 0) {
        const shotCount = enemy.health < enemy.maxHealth / 2 ? 5 : 3

        throwPullRequestVolley(world, enemy, shotCount)
        setState(enemy, 'recover', 0.9)
      }

      break
    case 'chargeWindup':
      enemy.vx = 0

      if (enemy.timer <= 0) {
        setState(enemy, 'charge', BOSS_CHARGE_TIME, sounds.agentZap)
        enemy.facing = Math.sign(dx) || 1
      }

      break
    case 'charge':
      enemy.vx = enemy.facing * ROLL_SPEED

      if (overlaps(boxOf({ ...enemy, ...ROLL_BODY }), boxOf(player))) {
        hurtPlayer(world, enemy.x)
      }

      if (enemy.hitWall || enemy.timer <= 0) {
        setState(enemy, 'stunned', 1.3, sounds.slam)
        world.shake = 6
        enemy.vx = 0
      }

      break
    case 'stunned':
    case 'recover':
      enemy.vx = 0

      if (enemy.timer <= 0) {
        enemy.state = 'walk'
        enemy.cooldown = (1 + Math.random()) * pace
      }

      break
  }

  enemy.spin += spinRate(enemy) * dt
  stepBody(enemy, dt, world.blocked)
}

function spinRate(enemy: Enemy): number {
  if (enemy.state === 'charge') {
    return enemy.facing * ROLL_SPIN
  }

  if (enemy.state === 'hop') {
    return enemy.facing * HOP_SPIN
  }

  if (enemy.state === 'walk' || enemy.state === 'drop' || enemy.state === 'speak') {
    return enemy.facing * IDLE_SPIN
  }

  return 0
}

function chooseAttack(enemy: Enemy, distance: number): void {
  enemy.vx = 0

  const roll = Math.random()

  if (distance < 56 || roll < 0.35) {
    setState(enemy, 'slamWindup', 0.6, sounds.bossRoar)
  } else if (roll < 0.7) {
    setState(enemy, 'tossWindup', 0.7, sounds.bossRoar)
  } else {
    setState(enemy, 'chargeWindup', 0.6, sounds.bossRoar)
  }
}

function speak(world: World, enemy: Enemy): void {
  world.timers.bossBubble = SPEECH_TIME

  const speechTime = world.save.speedrun ? 0 : SPEECH_TIME

  setState(enemy, 'speak', speechTime)
}

function land(world: World, enemy: Enemy): void {
  groundImpact(world, enemy.x, enemy.y, BOSS_QUAKE)
  world.freeze = Math.max(world.freeze, 0.06)
}

function quake(world: World, enemy: Enemy): void {
  land(world, enemy)

  const wave = (offset: number, direction: number) => ({
    x: enemy.x + offset,
    y: enemy.y,
    direction,
    scale: 1.6,
    time: 0,
    life: 3,
    friendly: false,
    struck: new Set<Enemy>(),
  })

  world.waves.push(wave(-10, -1), wave(10, 1))
}
