import { sounds } from './audio/sounds'
import { ROWS, TILE, WORLD_HEIGHT } from './constants'
import { isWater, tileAt, WATER_Y } from './level'
import { burst, showToast, type World } from './world'

const SPLASH_COLORS = ['#ffffff', '#8fe8ff', '#4ac0e0']

export function checkHazards(world: World): void {
  const player = world.player
  if (isWater(Math.floor(player.x / TILE)) && player.y > WATER_Y + 4) {
    fallInPool(world)
    return
  }
  const row = Math.floor((player.y - 4) / TILE)
  const left = Math.floor((player.x - 2) / TILE)
  const right = Math.floor((player.x + 2) / TILE)
  const leftGlass = row >= 0 && row < ROWS && tileAt(left, row) === '^'
  const rightGlass = row >= 0 && row < ROWS && tileAt(right, row) === '^'
  if (player.onGround && leftGlass !== rightGlass) stopAtGlass(world, rightGlass ? right * TILE - 3 : (left + 1) * TILE + 2)
  else if (leftGlass || rightGlass) cutOnGlass(world)
  else if (player.y > WORLD_HEIGHT + 30) fallBackToSafety(world)
}

function stopAtGlass(world: World, edgeX: number): void {
  const player = world.player
  player.x = edgeX
  player.vx = 0
  player.dashTime = 0
}

function cutOnGlass(world: World): void {
  const player = world.player
  const away = player.x < player.safeSpot.x ? 1 : -1
  player.vx = away * 110
  player.vy = -240
  player.onGround = false
  player.stunned = 0.5
  player.attack = null
  player.dashTime = 0
  if (player.invulnerable > 0) return
  player.health -= 1
  player.invulnerable = 1.2
  world.shake = 3
  sounds.hurt()
  if (player.health <= 0) player.dead = true
}

function fallInPool(world: World): void {
  const x = world.player.x
  for (let i = 0; i < 26; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 10, y: WATER_Y, vx: (Math.random() - 0.5) * 100, vy: -70 - Math.random() * 130,
      life: 0.6 + Math.random() * 0.4, color: SPLASH_COLORS[i % SPLASH_COLORS.length] ?? '#fff', gravity: 520, floor: null, size: 1,
    })
  }
  sounds.splash()
  fallBackToSafety(world)
  showToast(world, 'The drinks are free. The pool is not.')
}

function fallBackToSafety(world: World): void {
  const player = world.player
  player.health -= 1
  player.lockedDirection = Math.sign(player.vx) || player.facing
  player.x = player.safeSpot.x
  player.y = player.safeSpot.y
  player.vx = 0
  player.vy = 0
  player.invulnerable = 1.2
  player.attack = null
  player.dashTime = 0
  world.shake = 4
  sounds.hurt()
  if (player.health <= 0) player.dead = true
  else burst(world, player.x, player.y - 9, '#d8d0e8', 14, 50)
}
