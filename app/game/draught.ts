import { sounds } from './audio/sounds'
import { isPadBare } from './bookcase'
import { TILE } from './constants'
import { createTwirls, updateTwirls, type Twirl } from './dustTwirls'
import { areaAt, SHAFT_COL } from './level'
import type { World } from './world'
import { viewport } from './viewport'

const FIRST_GUST = 1
const GUST = { every: 9, rise: 0.4, hold: 0.9, fade: 0.8 }
const BREEZE = 0.4
const FEELS_WIND = 60

export const DRAUGHT_FROM = (SHAFT_COL + 2) * TILE

export interface Draught {
  time: number
  twirls: Twirl[]
}

export const createDraught = (): Draught => ({ time: 0, twirls: [] })

const calmingOf = ({ bookcase }: World) => Math.max(0, 1 - (bookcase.time ?? 0))

export const twirlStrength = (world: World) => (isPadBare(world) ? 0 : calmingOf(world))

export function draughtStrength(world: World): number {
  const blowing = world.draught.time - FIRST_GUST

  if (blowing < 0 || isPadBare(world)) {
    return 0
  }

  const age = blowing % GUST.every
  const gust = Math.min(1, age / GUST.rise) * Math.exp(-Math.max(0, age - GUST.hold) / GUST.fade)

  return calmingOf(world) * Math.max(gust, Math.min(BREEZE, blowing))
}

const isInDraught = (x: number) =>
  areaAt(x) === 'sewer' || (areaAt(x) === 'forge' && x < DRAUGHT_FROM + FEELS_WIND)

export function updateDraught(world: World, dt: number): void {
  const { draught, bookcase, player } = world

  draught.twirls = updateTwirls(draught.twirls, dt)

  if (isPadBare(world) || bookcase.time !== null) {
    return
  }

  if (!isInDraught(player.x)) {
    Object.assign(draught, createDraught())

    return
  }

  const gustsAt = (time: number) => Math.floor((time - FIRST_GUST) / GUST.every)
  const before = gustsAt(draught.time)
  const blownBefore = draught.time - FIRST_GUST

  draught.time += dt

  draught.twirls.push(
    ...createTwirls(
      blownBefore,
      draught.time - FIRST_GUST,
      Math.min(DRAUGHT_FROM, world.cameraX + viewport.width),
    ),
  )

  if (gustsAt(draught.time) > before) {
    sounds.hallGust()
  }
}
