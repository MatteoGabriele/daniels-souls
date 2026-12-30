import { sounds } from './audio/sounds'
import { startClimb, TRAPDOOR_LADDER } from './climb'
import { trapdoor } from './level'
import type { World } from './world'

const LID_TIME = 0.45
const DUST = ['#6a6e7a', '#8a8e9a', '#3a3e48']

export const isNearClosedTrapdoor = (world: World) => {
  return (
    !world.save.trapdoorOpen &&
    Math.abs(world.player.x - trapdoor.x) < 22 &&
    Math.abs(world.player.y - trapdoor.y) < 20
  )
}

export function openTrapdoor(world: World): void {
  world.save.trapdoorOpen = true
  world.shake = 2
  sounds.hatch()

  for (let i = 0; i < 16; i++) {
    world.particles.push({
      x: trapdoor.x + (Math.random() - 0.5) * 16,
      y: trapdoor.y - 1,
      vx: (Math.random() - 0.5) * 70,
      vy: -20 - Math.random() * 50,
      life: 0.4 + Math.random() * 0.4,
      color: DUST[i % DUST.length] ?? '#8a8e9a',
      gravity: 160,
      floor: trapdoor.y,
      size: 1,
    })
  }

  startClimb(world, TRAPDOOR_LADDER, true, LID_TIME)
}
