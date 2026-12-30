import { clamp } from '#engine/math'
import { groundMessageNear, groundMessages } from './level'
import type { World } from './world'

const BRIGHTEN_SPEED = 8
const DIM_SPEED = 0.6
const READABLE = 0.6

export const createMessageGlows = (): number[] => groundMessages.map(() => 0)

export function updateGroundMessages(world: World, dt: number): void {
  const near = world.player.onGround ? groundMessageNear(world.player) : undefined

  world.messageGlows = world.messageGlows.map((glow, i) => {
    let step: number

    if (groundMessages[i] === near) {
      step = BRIGHTEN_SPEED * dt
    } else {
      step = -DIM_SPEED * dt
    }

    return clamp(glow + step)
  })
}

export function readableTip(world: World): string {
  return groundMessages.find((_, i) => (world.messageGlows[i] ?? 0) > READABLE)?.text ?? ''
}
