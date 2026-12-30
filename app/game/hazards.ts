import { sounds } from './audio/sounds'
import { TILE, WORLD_HEIGHT } from './constants'
import { isLava, LAVA_Y } from './level'
import { fallBackToSafety } from './safety'
import { startSink } from './sink'
import type { World } from './world'

const LAVA_COLORS = ['#ffe08a', '#ff9a2a', '#ff5a1a', '#5a4a4a']

export function checkHazards(world: World): void {
  const player = world.player

  if (isLava(Math.floor(player.x / TILE)) && player.y > LAVA_Y + 2) {
    fallInLava(world)

    return
  }

  if (player.y > WORLD_HEIGHT + 30) {
    fallBackToSafety(world)
  }
}

function fallInLava(world: World): void {
  const x = world.player.x

  for (let i = 0; i < 30; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * 12,
      y: LAVA_Y,
      vx: (Math.random() - 0.5) * 90,
      vy: -60 - Math.random() * 150,
      life: 0.5 + Math.random() * 0.6,
      color: LAVA_COLORS[i % LAVA_COLORS.length] ?? '#fff',
      gravity: 300,
      floor: null,
      size: 1,
    })
  }

  sounds.lavaBurn()
  startSink(world)
}
