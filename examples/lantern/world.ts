import type { Talk } from '#engine/dialogue'
import type { Particle } from '#engine/particles'
import type { Body } from '#engine/physics'
import { FLOOR } from './room.ts'

export type Action = 'left' | 'right' | 'jump'

export interface Player extends Body {
  facing: number
  walkTime: number
  hearts: number
  /** The time that the player cannot be hurt again, in seconds. */
  safeTime: number
}

export interface World {
  player: Player
  held: Set<Action>
  particles: Particle[]
  talk: Talk<{ text: string }> | null
  cameraX: number
  shake: number
  clock: number
}

export const MAX_HEARTS = 3

export function createWorld(): World {
  return {
    player: {
      x: 40,
      y: FLOOR,
      width: 8,
      height: 18,
      vx: 0,
      vy: 0,
      onGround: true,
      hitWall: 0,
      facing: 1,
      walkTime: 0,
      hearts: MAX_HEARTS,
      safeTime: 0,
    },
    held: new Set(),
    particles: [],
    talk: null,
    cameraX: 0,
    shake: 0,
    clock: 0,
  }
}
