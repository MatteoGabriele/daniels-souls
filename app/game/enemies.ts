import { sounds } from './audio/sounds'
import { TILE, WORLD_HEIGHT } from './constants'
import { hurtPlayer } from './combat'
import { updateSax } from './saxBoss'
import type { Enemy } from './entities'
import { isOnDanceFloor } from './level'
import { hasFloorAhead, stepBody } from './physics'
import type { World } from './world'

const SNAP_RANGE = 44
const SNAP_HEIGHT = 22

export function updateEnemies(world: World, dt: number): void {
  for (const enemy of world.enemies) {
    enemy.flash = Math.max(0, enemy.flash - dt)
    enemy.timer -= dt
    enemy.cooldown -= dt
    enemy.animTime += dt
    if (enemy.kind === 'sax') updateSax(world, enemy, dt)
    else updatePaparazzo(world, enemy, dt)
  }
  world.enemies = world.enemies.filter((enemy) => !enemy.dead)
}

function updatePaparazzo(world: World, enemy: Enemy, dt: number): void {
  const player = world.player
  const dx = player.x - enemy.x
  const dy = player.y - enemy.y
  const floorAhead = () => hasFloorAhead(enemy, enemy.facing, world.blocked)

  switch (enemy.state) {
    case 'walk':
      enemy.vx = enemy.facing * 20
      if (enemy.onGround && (!floorAhead() || enemy.hitWall)) enemy.facing = -enemy.facing
      if (Math.abs(dx) < 110 && Math.abs(dy) < 40) enemy.state = 'chase'
      break
    case 'dance':
      enemy.vx = 0
      if (Math.abs(dx) < 80 && Math.abs(dy) < 40) enemy.state = 'chase'
      break
    case 'chase':
      enemy.facing = Math.sign(dx) || enemy.facing
      enemy.vx = floorAhead() && Math.abs(dx) > 26 ? enemy.facing * 42 : 0
      if (Math.abs(dx) < SNAP_RANGE - 6 && Math.abs(dy) < 20 && enemy.cooldown <= 0) setState(enemy, 'windup', 0.5, sounds.flashCharge)
      if (!enemy.hunting && (Math.abs(dx) > 170 || Math.abs(dy) > 70)) enemy.state = isOnDanceFloor(Math.floor(enemy.x / TILE)) ? 'dance' : 'walk'
      break
    case 'windup':
      enemy.vx = 0
      if (enemy.timer <= 0) {
        setState(enemy, 'snap', 0.25, sounds.cameraSnap)
        enemy.struckPlayer = false
      }
      break
    case 'snap':
      enemy.vx = 0
      if (!enemy.struckPlayer && inFlash(enemy, dx, dy)) {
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
  stepBody(enemy, dt, world.blocked)
  if (enemy.y > WORLD_HEIGHT + 40) enemy.dead = true
}

function inFlash(enemy: Enemy, dx: number, dy: number): boolean {
  return Math.sign(dx) === enemy.facing && Math.abs(dx) < SNAP_RANGE && dy > -SNAP_HEIGHT && dy < 8
}

export function setState(enemy: Enemy, state: Enemy['state'], time: number, sound?: () => void): void {
  enemy.state = state
  enemy.timer = time
  sound?.()
}
