import { sounds } from './audio/sounds'
import type { Point } from './level'
import { packageBody, stepPackages, type PackageBody } from './packagePhysics'
import { hasForcePush } from './state'
import type { World } from './world'

export interface RestlessBox {
  body: PackageBody
  homeX: number
  nextKnock: number
  knocksLeft: number
}

export const HOOK_BOX = { width: 20, height: 13 }

const CALM = { least: 1.5, spread: 2.2 }
const PAIR_GAP = 0.32
const PUNCH = { least: 1.7, spread: 1.1, second: 0.6 }
const WANDER = 3
const HEARD = 170
const LAND_SPEED = 14

export function createRestlessBox({ x, y }: Point): RestlessBox {
  return {
    body: packageBody(x, y - HOOK_BOX.height / 2, HOOK_BOX.width, HOOK_BOX.height),
    homeX: x,
    nextKnock: CALM.least,
    knocksLeft: 0,
  }
}

export function updateRestlessBox(world: World, dt: number): void {
  const { restlessBox: box, hookScene, player, save } = world

  if (!box) {
    return
  }

  const loudness = Math.max(0, 1 - Math.abs(player.x - box.body.x) / HEARD)
  const landing = stepPackages([box.body], dt, world.blocked)

  if (landing > LAND_SPEED) {
    sounds.boxNudge(loudness * Math.min(1, landing / 40))
  }

  if (hookScene || hasForcePush(save)) {
    return
  }

  box.nextKnock -= dt

  if (box.nextKnock > 0) {
    return
  }

  const isSecond = box.knocksLeft > 0

  const strength = isSecond ? PUNCH.second : 1

  knock(box, PUNCH.least + Math.random() * PUNCH.spread * strength)
  sounds.boxNudge(loudness)

  const isLastKnock = isSecond || Math.random() < 0.4

  box.knocksLeft = isLastKnock ? 0 : 1
  box.nextKnock = box.knocksLeft ? PAIR_GAP : CALM.least + Math.random() * CALM.spread
}

/** Returns the side that brings the box back, or a random side near its home. */
function knockSide(drift: number): number {
  if (Math.abs(drift) > WANDER) {
    return -Math.sign(drift)
  }

  return Math.random() < 0.5 ? -1 : 1
}

// A punch from inside tips the box over one bottom corner. Gravity brings it back.
export function knock({ body, homeX }: RestlessBox, strength: number): void {
  const drift = body.x - homeX
  const side = knockSide(drift)

  body.restTime = 0
  body.spin += side * strength
  body.vx += (side * strength * body.height) / 2
  body.vy -= (strength * body.width) / 2
}
