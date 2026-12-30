import { clamp } from '#engine/math'
import { defineState } from '#engine/features'
import { drawEntryDoor } from './art/campus/entrance'
import { sounds } from './audio/sounds'
import type { GameFeature } from './feature'
import { hqEntrance, type Point } from './level'
import { peopleOf } from './passersby'
import type { World } from './world'

export interface EntryDoor {
  opening: number
  side: number
}

const SENSOR = { range: 34, height: 40 }
const SWING_TIME = 0.28

const entryDoor = defineState((): EntryDoor => ({ opening: 0, side: 1 }))

export const entryDoorFeature: GameFeature = {
  name: 'entryDoor',
  reset: entryDoor.reset,
  update: { play: updateEntryDoor },
  draw: { doors: (ctx, world) => drawEntryDoor(ctx, entryDoor.of(world)) },
}

const isAtDoor = ({ x, y }: Point) =>
  Math.abs(x - hqEntrance.x) < SENSOR.range && hqEntrance.y - y < SENSOR.height

function updateEntryDoor(world: World, dt: number): void {
  const door = entryDoor.of(world)

  const peopleInFront = peopleOf(world).filter(({ away }) => away <= 0)
  const people = peopleInFront.map(({ x }) => ({ x, y: hqEntrance.y }))
  const livingEnemies = world.enemies.filter((enemy) => !enemy.dead)
  const walkers = [world.player, ...livingEnemies, ...people]
  const walker = walkers.find(isAtDoor)

  if (walker && door.opening === 0) {
    door.side = walker.x < hqEntrance.x ? 1 : -1

    if (walker === world.player) {
      sounds.glassDoor()
    }
  }

  const step = dt / SWING_TIME

  const change = walker ? step : -step

  door.opening = clamp(door.opening + change)
}
