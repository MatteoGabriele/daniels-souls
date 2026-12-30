import { AIR_PIPE, RIDE_TIME } from './airPipe'
import { sounds } from './audio/sounds'
import { ARCHIVE_BELT, BELT_SPEED, beltPath, NODE_MODULES, SERVICE_BELT, type Belt } from './belts'
import { areaAt } from './level'
import type { World } from './world'

const HEARING = 260

function parcelArrives(belt: Belt, clock: number, dt: number): boolean {
  const { path, count } = beltPath(belt)
  const arrivals = (time: number) => Math.floor((time * BELT_SPEED * count) / path)

  return arrivals(clock) > arrivals(clock - dt)
}

export function updateBeltSounds(world: World, dt: number): void {
  const { player, clock } = world
  const area = areaAt(player.x)
  const nearness = (x: number) => Math.max(0, 1 - Math.abs(player.x - x) / HEARING)

  if (area === 'service' && parcelArrives(SERVICE_BELT, clock, dt)) {
    sounds.hatchFlap(0.4 + 0.6 * nearness(SERVICE_BELT.right))
  }

  if (area === 'archive' && parcelArrives(ARCHIVE_BELT, clock, dt)) {
    sounds.vortexSwallow(0.1 + 0.9 * nearness(NODE_MODULES.x))
  }

  if (area === 'archive' && parcelArrives(ARCHIVE_BELT, clock + RIDE_TIME, dt)) {
    sounds.airBlast(nearness(AIR_PIPE.riser))
  }
}
