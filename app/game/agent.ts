import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { boxOf, overlaps, stepBody, type Box } from './physics'
import { isOrchestrator, isRaw, standsAtPost } from './agentModels'
import { pathClear, planMove } from './agentMoves'
import { AGENT_SLAM, groundImpact } from './impact'
import { stumble } from './agentBlind'
import { enemyPace } from './difficulty'
import type { World } from './world'

const WAKE_RANGE = 84
export const BOOT_TIME = 0.6
const SPOT_RANGE = 150
const HEARING_RANGE = 180
const LUNGE_RANGE = 52
const FIST_REACH = 12
const GIVE_UP_RANGE = 300
const GIVE_UP_HEIGHT = 110
const HOP_SPEED = 320
const LEAP_SPEED = 125
const HOP_COOLDOWN = 0.7
const REACH_UP_COOLDOWN = 1.4
const REACH_UP_RANGE = 56
const STUCK_HOP = 0.4
const STUCK_LIMIT = 1.2
const PACE_TIME = 1.1

const SLAM_WAVE_LIFE = 0.6
const SLAM_WINDUP = 0.75
const SLAM_STEP = 40
const RAW = { speed: 34, windup: 0.6, lunge: 120 }

const windupTime = (enemy: Enemy, pace: number) => (isOrchestrator(enemy.model) ? SLAM_WINDUP : isRaw(enemy.model) ? RAW.windup : enemy.hunting ? 0.35 : 0.45) / pace
const lungeSpeed = (enemy: Enemy) => (isOrchestrator(enemy.model) ? SLAM_STEP : isRaw(enemy.model) ? RAW.lunge : enemy.hunting ? 200 : 180)
const chaseSpeed = (enemy: Enemy, pace: number) => (isRaw(enemy.model) ? RAW.speed : enemy.hunting ? 62 : 52) * pace

export const isAwake = (enemy: Enemy) => enemy.state !== 'dormant' && enemy.state !== 'rise'

function punchBox(enemy: Enemy): Box {
  const body = boxOf(enemy)
  const front = enemy.x + enemy.facing * (enemy.width / 2 + FIST_REACH)
  return { left: Math.min(body.left, front), top: body.top, right: Math.max(body.right, front), bottom: body.bottom }
}

export function updateAgent(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const dy = player.y - enemy.y

  switch (enemy.state) {
    case 'dormant':
      enemy.vx = 0
      if (Math.abs(dx) < WAKE_RANGE && Math.abs(dy) < 40) {
        enemy.facing = Math.sign(dx) || 1
        if (standsAtPost(enemy.model)) setState(enemy, 'chase', 0, sounds.agentPing)
        else setState(enemy, 'rise', BOOT_TIME, sounds.agentBoot)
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
      if (enemy.onGround && (enemy.hitWall !== 0 || !pathClear(enemy, enemy.facing, world.blocked))) enemy.facing = -enemy.facing
      if (enemy.timer <= 0 && Math.abs(dx) < SPOT_RANGE && Math.abs(dy) < 60) enemy.state = 'chase'
      break
    case 'chase':
      chase(world, enemy, dx, dy)
      break
    case 'windup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        setState(enemy, 'charge', 0.28, sounds.agentPunch)
        enemy.struckPlayer = false
        if (isOrchestrator(enemy.model)) slam(world, enemy)
      }
      break
    case 'charge':
      enemy.vx = pathClear(enemy, enemy.facing, world.blocked) ? enemy.facing * lungeSpeed(enemy) : 0
      if (!enemy.struckPlayer && overlaps(punchBox(enemy), boxOf(player))) {
        enemy.struckPlayer = true
        hurtPlayer(world, enemy.x)
      }
      if (enemy.timer <= 0) {
        enemy.vx = 0
        setState(enemy, 'recover', 0.55 / enemyPace(world.save.cycle))
      }
      break
    case 'recover':
      enemy.vx *= 0.8
      if (enemy.timer <= 0) {
        enemy.state = 'chase'
        enemy.cooldown = (enemy.hunting ? 0.25 : 0.45) + Math.random() * 0.4
      }
      break
    case 'hurt':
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
  const closing = enemy.state === 'chase' && Math.abs(dx) > LUNGE_RANGE
  stepBody(enemy, dt, world.blocked)
  if (airborne && enemy.onGround && Math.abs(dx) < HEARING_RANGE) sounds.agentLand()
  const stalled = closing && enemy.onGround && Math.abs(enemy.x - startX) < 0.05
  enemy.stuckTime = stalled ? enemy.stuckTime + dt : 0
  if (enemy.y > WORLD_HEIGHT + 40) enemy.dead = true
}

function slam(world: World, enemy: Enemy): void {
  groundImpact(world, enemy.x + enemy.facing * 8, enemy.y, AGENT_SLAM)
  world.waves.push({ x: enemy.x + enemy.facing * 10, y: enemy.y, direction: enemy.facing, scale: 1, time: 0, life: SLAM_WAVE_LIFE, friendly: false, struck: new Set() })
}

function chase(world: World, enemy: Enemy, dx: number, dy: number): void {
  if (!enemy.onGround) return
  const distance = Math.abs(dx)
  const speed = chaseSpeed(enemy, enemyPace(world.save.cycle))
  enemy.facing = Math.sign(dx) || enemy.facing
  if (!enemy.hunting && (distance > GIVE_UP_RANGE || Math.abs(dy) > GIVE_UP_HEIGHT)) {
    enemy.state = standsAtPost(enemy.model) ? 'dormant' : 'walk'
    enemy.vx = 0
    return
  }
  const move = distance > 18 ? planMove(enemy, enemy.facing, dy > TILE, world.blocked) : 'stop'
  const canHop = enemy.hopCooldown <= 0
  enemy.vx = move === 'walk' || (move === 'jump' && canHop) ? enemy.facing * speed : 0
  if (enemy.stuckTime > STUCK_LIMIT) {
    pace(enemy)
    return
  }
  if (move === 'jump' && canHop) hop(enemy, LEAP_SPEED, HOP_COOLDOWN)
  else if (canHop && move === 'walk' && enemy.stuckTime > STUCK_HOP) hop(enemy, speed, HOP_COOLDOWN)
  else if (canHop && dy < -TILE && distance < REACH_UP_RANGE) hop(enemy, move === 'walk' ? speed : 0, REACH_UP_COOLDOWN)
  if (enemy.cooldown > 0 || !enemy.onGround) return
  if (distance < LUNGE_RANGE && Math.abs(dy) < 20) setState(enemy, 'windup', windupTime(enemy, enemyPace(world.save.cycle)), sounds.agentBeep)
}

function pace(enemy: Enemy): void {
  enemy.stuckTime = 0
  enemy.facing = -enemy.facing
  setState(enemy, 'walk', PACE_TIME)
}

function hop(enemy: Enemy, speed: number, rest: number): void {
  enemy.vy = -HOP_SPEED
  enemy.vx = enemy.facing * speed
  enemy.onGround = false
  enemy.hopCooldown = rest
}
