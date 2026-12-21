import { sounds } from './audio/sounds'
import { ROWS, TILE, WORLD_HEIGHT } from './constants'
import { isWater, tileAt, WATER_Y } from './level'
import { say, showToast, type World } from './world'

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
  const onGlass = row >= 0 && row < ROWS && (tileAt(left, row) === '^' || tileAt(right, row) === '^')
  if (onGlass || player.y > WORLD_HEIGHT + 30) fallBackToSafety(world)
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
  say(world, 'Glug!', 1)
  showToast(world, 'The drinks are free. The pool is not.')
}

function fallBackToSafety(world: World): void {
  const player = world.player
  player.health -= 1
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
}
