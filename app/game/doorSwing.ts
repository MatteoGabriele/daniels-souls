import { sounds } from './audio/sounds'
import type { World } from './world'

export interface DoorSwing {
  x: number
  time: number
}

export const OPEN_TIME = 0.3
const HOLD_TIME = 0.55
const STEP_IN_TIME = 0.35

const share = (value: number) => Math.max(0, Math.min(1, value))

export function openDoor(world: World, x: number): void {
  world.doorSwing = { x, time: 0 }
  sounds.slidingDoor()
}

export function updateDoorSwing(world: World, dt: number): void {
  const swing = world.doorSwing

  if (!swing) {
    return
  }

  swing.time += dt

  if (swing.time > OPEN_TIME * 2 + HOLD_TIME) {
    world.doorSwing = null
  }
}

export function doorOpening(world: World, x: number): number {
  const { crossing, doorSwing } = world

  if (crossing?.door?.x === x) {
    return share(crossing.time / OPEN_TIME)
  }

  if (doorSwing?.x !== x) {
    return 0
  }

  return Math.min(
    share(doorSwing.time / OPEN_TIME),
    share(2 + (HOLD_TIME - doorSwing.time) / OPEN_TIME),
  )
}

export function stepInShade(world: World): number {
  return share(((world.crossing?.time ?? 0) - OPEN_TIME) / STEP_IN_TIME)
}
