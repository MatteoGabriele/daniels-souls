import { sounds } from './audio/sounds'
import { WORLD_HEIGHT } from './constants'
import { hurtPlayer } from './combat'
import type { Enemy } from './entities'
import { boxOf, hasFloorAhead, overlaps, stepBody } from './physics'
import type { World } from './world'

export function updateEnemies(world: World, dt: number): void {
  for (const enemy of world.enemies) {
    enemy.flash = Math.max(0, enemy.flash - dt)
    enemy.timer -= dt
    enemy.cooldown -= dt
    enemy.animTime += dt
    if (enemy.kind === 'bouncer') updateBouncer(world, enemy, dt)
    else updateSkeleton(world, enemy, dt)
  }
  world.enemies = world.enemies.filter((enemy) => !enemy.dead)
}

function updateSkeleton(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const dy = player.y - enemy.y
  const floorAhead = () => hasFloorAhead(enemy, enemy.facing, world.gatesClosed)

  switch (enemy.state) {
    case 'walk':
      enemy.vx = enemy.facing * 20
      if (enemy.onGround && (!floorAhead() || enemy.hitWall)) enemy.facing = -enemy.facing
      if (Math.abs(dx) < 110 && Math.abs(dy) < 40) enemy.state = 'chase'
      break
    case 'chase':
      enemy.facing = Math.sign(dx) || enemy.facing
      enemy.vx = floorAhead() ? enemy.facing * 42 : 0
      if (Math.abs(dx) < 22 && Math.abs(dy) < 20 && enemy.cooldown <= 0) setState(enemy, 'windup', 0.45, sounds.rattle)
      if (Math.abs(dx) > 170 || Math.abs(dy) > 70) enemy.state = 'walk'
      break
    case 'windup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        setState(enemy, 'lunge', 0.22)
        enemy.struckPlayer = false
      }
      break
    case 'lunge':
      enemy.vx = floorAhead() ? enemy.facing * 170 : 0
      if (!enemy.struckPlayer && overlaps(boxOf(enemy), boxOf(player))) {
        enemy.struckPlayer = true
        hurtPlayer(world, enemy.x)
      }
      if (enemy.timer <= 0) setState(enemy, 'recover', 0.5)
      break
    case 'recover':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        enemy.state = 'chase'
        enemy.cooldown = 0.7 + Math.random() * 0.6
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
  stepBody(enemy, dt, world.gatesClosed)
  if (enemy.y > WORLD_HEIGHT + 40) enemy.dead = true
}

function updateBouncer(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const pace = enemy.health < enemy.maxHealth / 2 ? 0.65 : 1

  switch (enemy.state) {
    case 'drop':
      if (enemy.onGround) {
        enemy.state = 'walk'
        stomp(world, enemy)
      }
      break
    case 'walk':
      enemy.facing = Math.sign(dx) || 1
      enemy.vx = enemy.facing * 26
      if (enemy.cooldown <= 0) {
        const slam = Math.abs(dx) < 50 || Math.random() < 0.45
        setState(enemy, slam ? 'slamWindup' : 'chargeWindup', slam ? 0.7 : 0.6, sounds.rattle)
        enemy.vx = 0
      }
      break
    case 'slamWindup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        setState(enemy, 'recover', 0.8)
        stomp(world, enemy)
        if (Math.abs(dx) < 24 && Math.abs(player.y - enemy.y) < 30) hurtPlayer(world, enemy.x, 2)
      }
      break
    case 'chargeWindup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        setState(enemy, 'charge', 1.4)
        enemy.facing = Math.sign(dx) || 1
      }
      break
    case 'charge':
      enemy.vx = enemy.facing * 175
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
  stepBody(enemy, dt, world.gatesClosed)
}

function stomp(world: World, enemy: Enemy): void {
  world.shake = 8
  sounds.slam()
  world.waves.push({ x: enemy.x - 10, y: enemy.y, direction: -1, time: 0 }, { x: enemy.x + 10, y: enemy.y, direction: 1, time: 0 })
}

function setState(enemy: Enemy, state: Enemy['state'], time: number, sound?: () => void): void {
  enemy.state = state
  enemy.timer = time
  sound?.()
}
