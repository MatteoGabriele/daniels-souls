import { cameraRange } from './camera'
import { TILE, VIEW_WIDTH } from './constants'
import { SHAFT_COL, terminals } from './level'
import { showToast, type World } from './world'

const stations = terminals.map((terminal) => ({ x: terminal.x + 16, y: terminal.y }))

function targetStation(x: number, direction: number): number {
  if (direction > 0) return stations.findIndex((station) => station.x > x + TILE)
  return stations.findLastIndex((station) => station.x < x - TILE)
}

export function skipToStation(world: World, direction: number): void {
  const player = world.player
  const index = targetStation(player.x, direction)
  const station = stations[index]
  if (!station) return
  if (station.x >= SHAFT_COL * TILE) world.save.trapdoorOpen = true
  player.x = station.x
  player.y = station.y
  player.vx = 0
  player.vy = 0
  player.safeSpot = { ...station }
  world.climb = null
  world.fade = 0
  const [min, max] = cameraRange(station.x)
  world.cameraX = Math.max(min, Math.min(max, station.x - VIEW_WIDTH * 0.4))
  showToast(world, `Dev skip: station ${index + 1}`, 1.2)
}
