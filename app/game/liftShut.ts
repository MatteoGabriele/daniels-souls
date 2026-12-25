import { sounds } from './audio/sounds'
import type { World } from './world'

const OPEN_TIME = 0.6
const SLIDE_TIME = 0.35
const SHUT_AT = OPEN_TIME + SLIDE_TIME

export function shutLift(world: World): void {
  world.liftShutTime = 0
}

export const liftOpening = (world: World) =>
  world.liftShutTime === null ? 0 : Math.min(1, Math.max(0, (SHUT_AT - world.liftShutTime) / SLIDE_TIME))

export function updateLiftShut(world: World, dt: number): void {
  if (world.liftShutTime === null) return
  world.liftShutTime += dt
  if (world.liftShutTime < SHUT_AT) return
  world.liftShutTime = null
  world.shake = Math.max(world.shake, 2)
  sounds.doorSlam()
}
