import { clamp } from '#engine/math'
import { sounds } from './audio/sounds'
import type { World } from './world'

export const LIFT_CALL = 0.75
const STAY_TIME = 0.6
const SLIDE_TIME = 0.45
const SHUT_AT = STAY_TIME + SLIDE_TIME

const share = (time: number) => clamp(time / SLIDE_TIME)

export function shutLift(world: World): void {
  world.liftShutTime = 0
}

export const liftArriving = ({ liftShutTime }: World) =>
  liftShutTime === null ? 0 : share(SHUT_AT - liftShutTime)

export const liftLeaving = ({ crossing }: World) =>
  crossing?.door?.kind === 'lift' ? share(crossing.time + LIFT_CALL) : 0

export function updateLiftShut(world: World, dt: number): void {
  if (world.liftShutTime === null) {
    return
  }

  world.liftShutTime += dt

  if (world.liftShutTime < SHUT_AT) {
    return
  }

  world.liftShutTime = null
  world.shake = Math.max(world.shake, 2)
  sounds.doorSlam()
}
