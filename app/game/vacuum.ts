import { ROWS, TILE } from './constants'
import type { World } from './world'

export interface Vacuum {
  x: number
  routeTime: number
  turn: number
}

export const VACUUM_DOCK = 1920
export const VACUUM_FLOOR = (ROWS - 2) * TILE
export const VACUUM_HEIGHT = 3
const REACH = 70
const SPEED = 9
const CHARGE_TIME = 6
const LEG = REACH / SPEED
const TURNS_PER_SECOND = 0.2

export const createVacuum = (): Vacuum => ({ x: VACUUM_DOCK, routeTime: 0, turn: 0 })

export const isSpinning = (world: World) => world.cat?.mode === 'spin'

export function updateVacuum(world: World, dt: number): void {
  const vacuum = world.vacuum

  if (isSpinning(world)) {
    vacuum.turn = (vacuum.turn + dt * TURNS_PER_SECOND) % 1

    return
  }

  vacuum.routeTime = (vacuum.routeTime + dt) % (LEG * 2 + CHARGE_TIME)

  let away: number

  if (vacuum.routeTime < LEG) {
    away = vacuum.routeTime
  } else {
    away = Math.max(0, LEG * 2 - vacuum.routeTime)
  }

  vacuum.x = VACUUM_DOCK + away * SPEED
}
