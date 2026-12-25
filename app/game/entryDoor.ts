import { sounds } from './audio/sounds'
import { hqEntrance, type Point } from './level'
import type { World } from './world'

export interface EntryDoor {
  opening: number
  side: number
}

const SENSOR = { range: 34, height: 40 }
const SWING_TIME = 0.28

export const createEntryDoor = (): EntryDoor => ({ opening: 0, side: 1 })

const isAtDoor = ({ x, y }: Point) => Math.abs(x - hqEntrance.x) < SENSOR.range && hqEntrance.y - y < SENSOR.height

export function updateEntryDoor(world: World, dt: number): void {
  const door = world.entryDoor
  const people = world.passersby.filter(({ away }) => away <= 0).map(({ x }) => ({ x, y: hqEntrance.y }))
  const walker = [world.player, ...world.enemies.filter((enemy) => !enemy.dead), ...people].find(isAtDoor)
  if (walker && door.opening === 0) {
    door.side = walker.x < hqEntrance.x ? 1 : -1
    if (walker === world.player) sounds.glassDoor()
  }
  const step = dt / SWING_TIME
  door.opening = Math.max(0, Math.min(1, door.opening + (walker ? step : -step)))
}
