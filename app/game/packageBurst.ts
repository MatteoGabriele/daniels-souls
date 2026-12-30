import { sounds } from './audio/sounds'
import { scatterDebris } from './breakables'
import type { LoosePackage } from './loosePackages'
import type { World } from './world'

const CARDBOARD = ['#8a6a44', '#a8845a', '#6a4e32', '#c0a67a', '#a02430']
const FLAPS = 6

export function burstPackage(world: World, loose: LoosePackage): void {
  const { x, y, width, height } = loose

  scatterDebris(world, { x, y: y + height / 2, width, height }, CARDBOARD)

  for (let i = 0; i < FLAPS; i++) {
    world.particles.push({
      x: x + (Math.random() - 0.5) * width,
      y: y - 2,
      vx: (Math.random() - 0.5) * 90,
      vy: -50 - Math.random() * 50,
      life: 1.2 + Math.random(),
      color: CARDBOARD[i % 3] ?? '#8a6a44',
      gravity: 190,
      floor: 'ground',
      size: 3,
    })
  }

  sounds.boxesFall()
}
