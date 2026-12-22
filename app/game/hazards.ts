import { sounds } from './audio/sounds'
import { ROWS, TILE, WORLD_HEIGHT } from './constants'
import { isLava, LAVA_Y, tileAt } from './level'
import { fallBackToSafety } from './safety'
import { showToast, type World } from './world'

const RIM_GRACE = 3
const LAVA_COLORS = ['#ffe08a', '#ff9a2a', '#ff5a1a', '#5a4a4a']

export function checkHazards(world: World): void {
  const player = world.player
  if (isLava(Math.floor(player.x / TILE)) && player.y > LAVA_Y + 2) {
    fallInLava(world)
    return
  }
  const row = Math.floor((player.y - 4) / TILE)
  const keycapsAt = (x: number) => row >= 0 && row < ROWS && tileAt(Math.floor(x / TILE), row) === '^'
  const leftKeycaps = keycapsAt(player.x - RIM_GRACE)
  const rightKeycaps = keycapsAt(player.x + RIM_GRACE)
  const rimEdge = Math.floor((player.x + RIM_GRACE) / TILE) * TILE
  if (leftKeycaps && rightKeycaps) hurtOnKeycaps(world)
  else if (player.onGround && rightKeycaps) stopAtKeycaps(world, rimEdge - RIM_GRACE)
  else if (player.onGround && leftKeycaps) stopAtKeycaps(world, rimEdge + 2)
  else if (player.y > WORLD_HEIGHT + 30) fallBackToSafety(world)
}

function stopAtKeycaps(world: World, edgeX: number): void {
  const player = world.player
  player.x = edgeX
  player.vx = 0
  player.dashTime = 0
}

function hurtOnKeycaps(world: World): void {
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

function fallInLava(world: World): void {
  const x = world.player.x
  for (let i = 0; i < 30; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 12, y: LAVA_Y, vx: (Math.random() - 0.5) * 90, vy: -60 - Math.random() * 150,
      life: 0.5 + Math.random() * 0.6, color: LAVA_COLORS[i % LAVA_COLORS.length] ?? '#fff', gravity: 300, floor: null, size: 1,
    })
  }
  sounds.lavaBurn()
  showToast(world, 'Too hot to merge.')
  fallBackToSafety(world)
}
