import { isBroken } from './breakables'
import type { SaveState } from './state'
import type { World } from './world'

export interface Fan {
  speed: number
  angle: number
}

const FULL_SPEED = 9
const SPIN_UP_TIME = 2.4

export const createFan = ({ ventsOn }: SaveState): Fan => ({
  speed: ventsOn ? FULL_SPEED : 0,
  angle: 0,
})

export const isAirFlowing = (world: World) => world.save.ventsOn || isBroken(world, 'grille')

export function updateVentilation({ fan, save }: World, dt: number): void {
  if (!save.ventsOn) {
    return
  }

  fan.speed = Math.min(FULL_SPEED, fan.speed + (dt * FULL_SPEED) / SPIN_UP_TIME)
  fan.angle += fan.speed * dt
}
