import { sounds } from './audio/sounds'
import { hurtPlayer } from './combat'
import { KING_CHARGE_TIME } from './constants'
import { setState } from './enemies'
import type { Enemy } from './entities'
import { boxOf, overlaps, stepBody } from './physics'
import { throwBoneVolley } from './shots'
import type { World } from './world'

const HOP_SPEED = -300
const SLIDE_SPEED = 175

export function updateBoneKing(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const pace = enemy.health < enemy.maxHealth / 2 ? 0.65 : 1

  switch (enemy.state) {
    case 'drop':
      if (enemy.onGround) {
        enemy.state = 'walk'
        quake(world, enemy)
      }
      break
    case 'walk':
      enemy.facing = Math.sign(dx) || 1
      enemy.vx = enemy.facing * 26
      if (enemy.cooldown <= 0) chooseAttack(enemy, Math.abs(dx))
      break
    case 'slamWindup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        setState(enemy, 'hop', 2)
        enemy.vy = HOP_SPEED
        enemy.vx = Math.max(-90, Math.min(90, dx * 1.2))
      }
      break
    case 'hop':
      if (enemy.onGround && enemy.vy >= 0) {
        enemy.vx = 0
        setState(enemy, 'recover', 0.8)
        quake(world, enemy)
        if (Math.abs(player.x - enemy.x) < 34 && Math.abs(player.y - enemy.y) < 40) hurtPlayer(world, enemy.x, 2)
      }
      break
    case 'tossWindup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        throwBoneVolley(world, enemy, enemy.health < enemy.maxHealth / 2 ? 5 : 3)
        setState(enemy, 'recover', 0.9)
      }
      break
    case 'chargeWindup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        setState(enemy, 'charge', KING_CHARGE_TIME, sounds.boneLunge)
        enemy.facing = Math.sign(dx) || 1
      }
      break
    case 'charge':
      enemy.vx = enemy.facing * SLIDE_SPEED
      if (overlaps(boxOf(enemy), boxOf(player))) hurtPlayer(world, enemy.x)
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
  stepBody(enemy, dt, world.blocked)
}

function chooseAttack(enemy: Enemy, distance: number): void {
  enemy.vx = 0
  const roll = Math.random()
  if (distance < 50 || roll < 0.35) setState(enemy, 'slamWindup', 0.6, sounds.kingRoar)
  else if (roll < 0.7) setState(enemy, 'tossWindup', 0.7, sounds.kingRoar)
  else setState(enemy, 'chargeWindup', 0.6, sounds.kingRoar)
}

function quake(world: World, enemy: Enemy): void {
  world.shake = 8
  sounds.slam()
  const wave = (offset: number, direction: number) => ({ x: enemy.x + offset, y: enemy.y, direction, time: 0, life: 3, friendly: false, struck: new Set<Enemy>() })
  world.waves.push(wave(-10, -1), wave(10, 1))
}
