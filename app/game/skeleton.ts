import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { TILE, WORLD_HEIGHT } from './constants'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { boxOf, hasFloorAhead, isSolid, overlaps, stepBody, type Box } from './physics'
import { throwShot } from './shots'
import { OUTFIT_TRAITS } from './outfits'
import type { World } from './world'

const WAKE_RANGE = 64
const RISE_TIME = 0.7
const SPOT_RANGE = 110
const LUNGE_RANGE = 46
const THROW_RANGE = { min: 80, max: 180 }
const THROW_CHANCE = 0.4
const SERVE_RANGE = { min: 24, max: 170 }
const KEEP_AWAY = 56
const SWORD_REACH = 14
const GUARD_STATES = new Set<Enemy['state']>(['walk', 'chase'])

const windupTime = (enemy: Enemy) => (enemy.hunting ? 0.45 : 0.6)
const lungeSpeed = (enemy: Enemy) => (enemy.hunting ? 190 : 165)

export const isAwake = (enemy: Enemy) => enemy.state !== 'dormant' && enemy.state !== 'rise'

export function blocksFrom(enemy: Enemy, attackerX: number): boolean {
  return enemy.kind === 'skeleton' && OUTFIT_TRAITS[enemy.outfit].shield && GUARD_STATES.has(enemy.state) && Math.sign(attackerX - enemy.x) === enemy.facing
}

function slashBox(enemy: Enemy): Box {
  const body = boxOf(enemy)
  const front = enemy.x + enemy.facing * (enemy.width / 2 + SWORD_REACH)
  return { left: Math.min(body.left, front), top: body.top, right: Math.max(body.right, front), bottom: body.bottom }
}

function pathClear(world: World, enemy: Enemy, direction = enemy.facing): boolean {
  const front = Math.floor((enemy.x + direction * (enemy.width / 2 + 4)) / TILE)
  const wall = isSolid(front, Math.floor((enemy.y - 4) / TILE), world.blocked)
  return !wall && hasFloorAhead(enemy, direction, world.blocked)
}

export function updateSkeleton(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const dy = player.y - enemy.y

  switch (enemy.state) {
    case 'dormant':
      enemy.vx = 0
      if (Math.abs(dx) < WAKE_RANGE && Math.abs(dy) < 40) {
        enemy.facing = Math.sign(dx) || 1
        if (OUTFIT_TRAITS[enemy.outfit].ranged) setState(enemy, 'chase', 0, sounds.glassClink)
        else setState(enemy, 'rise', RISE_TIME, sounds.skeletonRise)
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
        setState(enemy, 'charge', 0.28, sounds.boneLunge)
        enemy.struckPlayer = false
      }
      break
    case 'charge':
      enemy.vx = pathClear(world, enemy) ? enemy.facing * lungeSpeed(enemy) : 0
      if (!enemy.struckPlayer && overlaps(slashBox(enemy), boxOf(player))) {
        enemy.struckPlayer = true
        hurtPlayer(world, enemy.x)
      }
      if (enemy.timer <= 0) {
        enemy.vx = 0
        setState(enemy, 'recover', 0.75)
      }
      break
    case 'tossWindup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        throwShot(world, enemy)
        setState(enemy, 'recover', 0.45)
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

function chase(world: World, enemy: Enemy, dx: number, dy: number): void {
  if (OUTFIT_TRAITS[enemy.outfit].ranged) {
    serve(world, enemy, dx, dy)
    return
  }
  const distance = Math.abs(dx)
  enemy.facing = Math.sign(dx) || enemy.facing
  enemy.vx = pathClear(world, enemy) && distance > 22 ? enemy.facing * 32 : 0
  if (!enemy.hunting && (distance > 170 || Math.abs(dy) > 70)) {
    enemy.state = 'walk'
    return
  }
  if (enemy.cooldown > 0 || !enemy.onGround) return
  if (distance < LUNGE_RANGE && Math.abs(dy) < 20) {
    setState(enemy, 'windup', windupTime(enemy), sounds.boneRattle)
    return
  }
  if (!enemy.hunting || distance < THROW_RANGE.min || distance > THROW_RANGE.max) return
  enemy.cooldown = 0.6
  if (Math.random() < THROW_CHANCE) setState(enemy, 'tossWindup', 0.4, sounds.boneRattle)
}

function serve(world: World, enemy: Enemy, dx: number, dy: number): void {
  const distance = Math.abs(dx)
  enemy.facing = Math.sign(dx) || enemy.facing
  const back = -enemy.facing
  enemy.vx = distance < KEEP_AWAY && pathClear(world, enemy, back) ? back * 28 : 0
  if (!enemy.hunting && (distance > SPOT_RANGE + 60 || Math.abs(dy) > 70)) {
    enemy.state = 'dormant'
    enemy.vx = 0
    return
  }
  if (enemy.cooldown > 0 || !enemy.onGround) return
  if (distance < SERVE_RANGE.min || distance > SERVE_RANGE.max || Math.abs(dy) > 60) return
  setState(enemy, 'tossWindup', windupTime(enemy), sounds.glassClink)
}
