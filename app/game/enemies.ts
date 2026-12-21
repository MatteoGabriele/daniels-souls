import { sounds } from './audio/sounds'
import { WORLD_HEIGHT } from './constants'
import { hurtPlayer } from './combat'
import { updateSax } from './saxBoss'
import type { Enemy } from './entities'
import { boxOf, hasFloorAhead, overlaps, stepBody } from './physics'
import type { World } from './world'

export function updateEnemies(world: World, dt: number): void {
  for (const enemy of world.enemies) {
    enemy.flash = Math.max(0, enemy.flash - dt)
    enemy.timer -= dt
    enemy.cooldown -= dt
    enemy.animTime += dt
    if (enemy.kind === 'sax') updateSax(world, enemy, dt)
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

export function setState(enemy: Enemy, state: Enemy['state'], time: number, sound?: () => void): void {
  enemy.state = state
  enemy.timer = time
  sound?.()
}
