import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { boxOf, hasFloorAhead, isSolid, overlaps, stepBody, type Box } from './physics'
import { isOrchestrator, standsAtPost } from './agentModels'
import type { World } from './world'

const WAKE_RANGE = 64
export const BOOT_TIME = 0.7
const SPOT_RANGE = 110
const LUNGE_RANGE = 46
const FIST_REACH = 12

const SLAM_WAVE_LIFE = 0.6
const SLAM_WINDUP = 0.75
const SLAM_STEP = 40

const windupTime = (enemy: Enemy) => (isOrchestrator(enemy.model) ? SLAM_WINDUP : enemy.hunting ? 0.45 : 0.6)
const lungeSpeed = (enemy: Enemy) => (isOrchestrator(enemy.model) ? SLAM_STEP : enemy.hunting ? 190 : 165)
const chaseSpeed = (enemy: Enemy) => (enemy.hunting ? 46 : 32)

export const isAwake = (enemy: Enemy) => enemy.state !== 'dormant' && enemy.state !== 'rise'

function punchBox(enemy: Enemy): Box {
  const body = boxOf(enemy)
  const front = enemy.x + enemy.facing * (enemy.width / 2 + FIST_REACH)
  return { left: Math.min(body.left, front), top: body.top, right: Math.max(body.right, front), bottom: body.bottom }
}

function pathClear(world: World, enemy: Enemy, direction = enemy.facing): boolean {
  const front = Math.floor((enemy.x + direction * (enemy.width / 2 + 4)) / TILE)
  const wall = isSolid(front, Math.floor((enemy.y - 4) / TILE), world.blocked)
  return !wall && hasFloorAhead(enemy, direction, world.blocked)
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
      if (enemy.onGround && !pathClear(world, enemy)) enemy.facing = -enemy.facing
      if (Math.abs(dx) < SPOT_RANGE && Math.abs(dy) < 40) enemy.state = 'chase'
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
      enemy.vx = pathClear(world, enemy) ? enemy.facing * lungeSpeed(enemy) : 0
      if (!enemy.struckPlayer && overlaps(punchBox(enemy), boxOf(player))) {
        enemy.struckPlayer = true
        hurtPlayer(world, enemy.x)
      }
      if (enemy.timer <= 0) {
        enemy.vx = 0
        setState(enemy, 'recover', 0.75)
      }
      break
    case 'recover':
      enemy.vx *= 0.8
      if (enemy.timer <= 0) {
        enemy.state = 'chase'
        enemy.cooldown = (enemy.hunting ? 0.4 : 0.8) + Math.random() * 0.6
      }
      break
    case 'hurt':
      enemy.vx *= 0.9
      if (enemy.timer <= 0) {
        enemy.state = 'chase'
        enemy.cooldown = 0.35
      }
      break
  }
  stepBody(enemy, dt, world.blocked)
  if (enemy.y > WORLD_HEIGHT + 40) enemy.dead = true
}

function slam(world: World, enemy: Enemy): void {
  world.shake = Math.max(world.shake, 3)
  sounds.slam()
  world.waves.push({ x: enemy.x + enemy.facing * 10, y: enemy.y, direction: enemy.facing, time: 0, life: SLAM_WAVE_LIFE, friendly: false, struck: new Set() })
}

function chase(world: World, enemy: Enemy, dx: number, dy: number): void {
  const distance = Math.abs(dx)
  enemy.facing = Math.sign(dx) || enemy.facing
  enemy.vx = pathClear(world, enemy) && distance > 22 ? enemy.facing * chaseSpeed(enemy) : 0
  if (!enemy.hunting && (distance > 170 || Math.abs(dy) > 70)) {
    enemy.state = standsAtPost(enemy.model) ? 'dormant' : 'walk'
    enemy.vx = 0
    return
  }
  if (enemy.cooldown > 0 || !enemy.onGround) return
  if (distance < LUNGE_RANGE && Math.abs(dy) < 20) setState(enemy, 'windup', windupTime(enemy), sounds.agentBeep)
}
