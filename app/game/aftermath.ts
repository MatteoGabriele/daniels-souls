import { startHeroScene } from './heroScene'
import { startHorde } from './horde'
import type { World } from './world'

const AFTERMATH_TIME = 1.6

export function startAftermath(world: World): void {
  world.aftermath = AFTERMATH_TIME
  world.shots = []
  world.waves = world.waves.filter((wave) => wave.friendly)
}

export function updateAftermath(world: World, dt: number): void {
  if (world.aftermath === null) {
    return
  }

  world.aftermath -= dt

  if (world.aftermath > 0 || !world.player.onGround) {
    return
  }

  world.aftermath = null

  if (world.cat && !world.save.heroForm) {
    startHeroScene(world, world.cat, world.player.y)
  } else {
    startHorde(world)
  }
}
