import { sounds } from './audio/sounds'
import { cordSpot } from './level'
import type { StrikePhase } from './sprites'
import { dropVeil } from './veil'
import type { World } from './world'

const STAND_X = cordSpot.x + 5
const REACH = 16
const STEP_SPEED = 50
const TUG_AT = 0.45
const DOWN_AT = 0.54
const DROP_AT = 0.6
const LET_GO_AT = 1.2
const DEPTH = 8

export const isPullingCord = (world: World) => world.cordPull !== null

export const isNearCord = ({ save, player, cordPull }: World) => {
  return (
    (save.metPineapple || save.speedrun) &&
    !save.veilDown &&
    cordPull === null &&
    player.onGround &&
    Math.abs(player.x - STAND_X) < REACH &&
    Math.abs(player.y - cordSpot.floor) < 4
  )
}

export function pullCord(world: World): void {
  world.cordPull = 0
  Object.assign(world.player, { vx: 0, vy: 0, attack: null, dashTime: 0, trail: [] })
}

export function pullPhase(time: number): StrikePhase {
  if (time < TUG_AT) {
    return 'load'
  }

  return time < DOWN_AT ? 'hit' : 'recover'
}

export function isStandingAtCord({ player }: World): boolean {
  return player.x === STAND_X
}

export function cordDip({ cordPull, veilTime }: World): number {
  if (cordPull !== null) {
    if (cordPull < TUG_AT) {
      return 0
    }

    if (cordPull < DOWN_AT) {
      return DEPTH / 2
    }

    return DEPTH
  }

  if (veilTime === 0) {
    return 0
  }

  const loose = veilTime - (LET_GO_AT - DROP_AT)

  return DEPTH * Math.exp(-loose * 7) * Math.cos(loose * 22)
}

export function updateCordPull(world: World, dt: number): void {
  const before = world.cordPull

  if (before === null) {
    return
  }

  if (!isStandingAtCord(world)) {
    stepToCord(world, dt)

    return
  }

  const time = before + dt

  Object.assign(world.player, { facing: -1, vx: 0 })

  if (before < TUG_AT && time >= TUG_AT) {
    sounds.cordPull()
  }

  if (before < DROP_AT && time >= DROP_AT) {
    dropVeil(world)
  }

  world.cordPull = time < LET_GO_AT ? time : null
}

function stepToCord(world: World, dt: number): void {
  const player = world.player
  const dx = STAND_X - player.x
  const step = Math.min(Math.abs(dx), STEP_SPEED * dt)

  const isFar = step < Math.abs(dx)

  player.x = isFar ? player.x + Math.sign(dx) * step : STAND_X
  player.facing = Math.sign(dx)
  player.vx = player.facing * STEP_SPEED
  player.walkTime += dt
}
