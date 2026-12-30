import { updateParticles } from '#engine/particles'
import { fillRect } from '#engine/pixel'
import type { LanternFeature } from './feature.ts'
import { isNeverBlocked, physics, ROOM, TILE } from './room.ts'

const isFloor = (col: number, row: number): boolean => physics.isFloor(col, row, isNeverBlocked)

export const sparksFeature: LanternFeature = {
  name: 'sparks',

  reset: (world) => {
    world.particles = []
  },

  update: {
    play: (world, seconds) => {
      world.particles = updateParticles(world.particles, seconds, {
        tileSize: TILE,
        bottom: ROOM.height,
        isFloor,
      })
    },
  },
  draw: {
    front: (ctx, { particles }) => {
      for (const { x, y, color } of particles) {
        fillRect(ctx, color, x, y, 1, 1)
      }
    },
  },
}
