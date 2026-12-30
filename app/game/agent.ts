import type { Box } from '#engine/math'
import { boxOf, overlaps } from '#engine/physics'
import { isIntroState } from './bossIntro'
import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { stepBody } from './physics'
import { isOrchestrator, isRaw, standsAtPost } from './agentModels'
import { pathClear } from './agentMoves'
import { returnToPost, search, spotPlayer, startReturn, startSearch } from './agentSearch'
import { alertEnemy, canSee, remembersPlayer, trackPlayer, WAKE } from './agentSenses'
import { isOutOfSignal, stopAtSewer } from './agentSignal'
import { crowdPace } from './agentSpacing'
import { hop, steerInAir, travel } from './agentTravel'
import { summonSubAgents } from './subAgents'
import { stumble } from './agentBlind'
import { enemyPace } from './difficulty'
import type { World } from './world'

export const BOOT_TIME = 0.6
const HEARING_RANGE = 180
const LUNGE_RANGE = 52
const FIST_REACH = 12
const ARRIVE = 18
const CROWD_ARRIVE = 64
const TRAIL_TIME = 4
const REACH_UP_COOLDOWN = 1.4
const REACH_UP_RANGE = 56
const STUCK_LIMIT = 1.2
const PACE_TIME = 1.1

const CONDUCT = { time: 0.95, range: 130, rest: 1.2 }
const RAW = { speed: 34, windup: 0.6, lunge: 120 }

const baseWindup = (enemy: Enemy) => {
  if (isOrchestrator(enemy.model)) {
    return CONDUCT.time
  }

  if (isRaw(enemy.model)) {
    return RAW.windup
  }

  return enemy.hunting ? 0.35 : 0.45
}

const windupTime = (enemy: Enemy, pace: number) => baseWindup(enemy) / pace
const attackRange = (enemy: Enemy) => (isOrchestrator(enemy.model) ? CONDUCT.range : LUNGE_RANGE)

const lungeSpeed = (enemy: Enemy) => {
  if (isOrchestrator(enemy.model)) {
    return 0
  }

  if (isRaw(enemy.model)) {
    return RAW.lunge
  }

  if (enemy.hunting) {
    return 200
  }

  return 180
}

const baseSpeed = (enemy: Enemy) => {
  if (isRaw(enemy.model)) {
    return RAW.speed
  }

  return enemy.hunting ? 62 : 52
}

const chaseSpeed = (enemy: Enemy, pace: number) => baseSpeed(enemy) * pace

export const isAwake = (enemy: Enemy) =>
  enemy.state !== 'dormant' && enemy.state !== 'rise' && !isIntroState(enemy.state)

function punchBox(enemy: Enemy): Box {
  const body = boxOf(enemy)
  const front = enemy.x + enemy.facing * (enemy.width / 2 + FIST_REACH)

  return {
    left: Math.min(body.left, front),
    top: body.top,
    right: Math.max(body.right, front),
    bottom: body.bottom,
  }
}

export function updateAgent(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const dy = player.y - enemy.y

  if (enemy.state !== 'dormant') {
    trackPlayer(world, enemy, dt)
  }

  switch (enemy.state) {
    case 'dormant':
      enemy.vx = 0

      if (canSee(world, enemy, WAKE)) {
        alertEnemy(world, enemy)
        enemy.facing = Math.sign(dx) || 1

        if (standsAtPost(enemy.model)) {
          setState(enemy, 'chase', 0, sounds.agentPing)
        } else {
          setState(enemy, 'rise', BOOT_TIME, sounds.agentBoot)
        }

        enemy.cooldown = 0.5
      }

      break
    case 'rise':
      if (enemy.timer <= 0) {
        enemy.state = 'chase'
        enemy.cooldown = 0.4
      }

      break
    case 'walk':
      enemy.vx = enemy.facing * 16

      if (
        enemy.onGround &&
        (enemy.hitWall !== 0 || !pathClear(enemy, enemy.facing, world.blocked))
      ) {
        enemy.facing = -enemy.facing
      }

      if (enemy.timer <= 0 && !spotPlayer(world, enemy) && standsAtPost(enemy.model)) {
        startReturn(enemy)
      }

      break
    case 'chase':
      chase(world, enemy, dy)

      break
    case 'search':
      search(world, enemy, dt)

      break
    case 'offline':
      enemy.vx = 0

      if (enemy.timer <= 0) {
        startReturn(enemy)
      }

      break
    case 'return':
      returnToPost(world, enemy)

      break
    case 'windup':
      enemy.vx = 0

      if (enemy.timer <= 0) {
        setState(enemy, 'charge', 0.28, sounds.agentPunch)
        enemy.struckPlayer = false
      }

      break
    case 'charge':
      const canLunge = pathClear(enemy, enemy.facing, world.blocked)

      enemy.vx = canLunge ? enemy.facing * lungeSpeed(enemy) : 0

      if (
        !isOrchestrator(enemy.model) &&
        !enemy.struckPlayer &&
        overlaps(punchBox(enemy), boxOf(player))
      ) {
        enemy.struckPlayer = true
        hurtPlayer(world, enemy.x)
      }

      if (enemy.timer <= 0) {
        enemy.vx = 0

        const restTime = isOrchestrator(enemy.model) ? CONDUCT.rest : 0.55

        setState(enemy, 'recover', restTime / enemyPace(world.save.cycle))
      }

      break
    case 'recover':
      enemy.vx *= 0.8

      if (enemy.timer <= 0) {
        enemy.state = 'chase'

        const pause = enemy.hunting ? 0.25 : 0.45

        enemy.cooldown = pause + Math.random() * 0.4
      }

      break
    case 'hurt':
      alertEnemy(world, enemy)
      enemy.vx *= 0.9

      if (enemy.timer <= 0) {
        enemy.state = enemy.blind > 0 ? 'blind' : 'chase'
        enemy.cooldown = 0.35
      }

      break
    case 'blind':
      stumble(world, enemy, dt)

      break
  }

  const startX = enemy.x
  const airborne = !enemy.onGround

  const giveUpDistance = remembersPlayer(enemy) ? LUNGE_RANGE : ARRIVE

  const closing =
    enemy.state === 'return' ||
    (enemy.state === 'chase' && Math.abs(enemy.lastSeenX - enemy.x) > giveUpDistance)

  stepBody(enemy, dt, world.blocked)
  stopAtSewer(enemy, startX, isOutOfSignal(player.x))

  if (airborne && enemy.onGround && Math.abs(dx) < HEARING_RANGE) {
    sounds.agentLand()
  }

  const stalled = closing && enemy.onGround && Math.abs(enemy.x - startX) < 0.05

  enemy.stuckTime = stalled ? enemy.stuckTime + dt : 0

  if (enemy.y > WORLD_HEIGHT + 40) {
    enemy.dead = true
  }
}

function chase(world: World, enemy: Enemy, dy: number): void {
  if (!enemy.onGround) {
    steerInAir(enemy)

    return
  }

  const knows = remembersPlayer(enemy)
  const dx = enemy.lastSeenX - enemy.x
  const distance = Math.abs(dx)
  const crowd = crowdPace(world.enemies, enemy)
  const arrived = distance < ARRIVE || (crowd < 1 && distance < CROWD_ARRIVE)

  if (!knows && (arrived || enemy.stuckTime > STUCK_LIMIT || enemy.unseenTime > TRAIL_TIME)) {
    startSearch(enemy)

    return
  }

  enemy.facing = Math.sign(dx) || enemy.facing

  if (enemy.stuckTime > STUCK_LIMIT) {
    walkBackAndForth(enemy)

    return
  }

  const speed = chaseSpeed(enemy, enemyPace(world.save.cycle)) * crowd
  const move = distance > ARRIVE ? travel(enemy, speed, dy > TILE, world.blocked) : 'stop'

  if (move === 'stop') {
    enemy.vx = 0
  }

  if (!enemy.onGround || enemy.unseenTime > 0) {
    return
  }

  if (enemy.hopCooldown <= 0 && dy < -TILE && distance < REACH_UP_RANGE) {
    const hopSpeed = move === 'walk' ? speed : 0

    hop(enemy, hopSpeed, REACH_UP_COOLDOWN)
  }

  if (enemy.cooldown > 0 || !enemy.onGround) {
    return
  }

  if (distance > attackRange(enemy) || Math.abs(dy) >= 20) {
    return
  }

  const windup = windupTime(enemy, enemyPace(world.save.cycle))

  setState(enemy, 'windup', windup, sounds.agentBeep)

  if (isOrchestrator(enemy.model)) {
    summonSubAgents(world, enemy, windup)
  }
}

function walkBackAndForth(enemy: Enemy): void {
  enemy.stuckTime = 0
  enemy.facing = -enemy.facing
  setState(enemy, 'walk', PACE_TIME)
}
