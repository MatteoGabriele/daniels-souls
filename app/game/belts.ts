import { ROWS, TILE } from './constants'
import { archiveLift, DEPOT, SERVICE, type Point } from './level'

export interface Belt {
  left: number
  right: number
  y: number
  direction: 1 | -1
  drop: number
  isFixed: boolean
}

export const BELT_SPEED = 14
export const PARCEL = { width: 10, height: 7 }
export const FALL_GRAVITY = 420
export const CRATE = { width: 56, height: 30 }
const GAP = 44
const FLOOR = (ROWS - 2) * TILE
const SERVICE_LEFT = (SERVICE.left + 1) * TILE
const DEPOT_LEFT = (DEPOT.left + 1) * TILE

export const NODE_MODULES: Point = { x: DEPOT_LEFT + 177, y: FLOOR }

export const SERVICE_BELT: Belt = {
  left: SERVICE_LEFT + 12,
  right: SERVICE_LEFT + 164,
  y: 76,
  direction: 1,
  drop: 0,
  isFixed: false,
}

export const ARCHIVE_BELT: Belt = {
  left: DEPOT_LEFT + 196,
  right: archiveLift.x - 32,
  y: 58,
  direction: -1,
  drop: FLOOR - CRATE.height - 56,
  isFixed: true,
}

export function beltPath({ left, right, drop }: Belt): {
  length: number
  fallTime: number
  path: number
  count: number
} {
  const hiddenLength = drop > 0 ? 0 : PARCEL.width
  const length = right - left + hiddenLength
  const fallTime = Math.sqrt((2 * drop) / FALL_GRAVITY)
  const path = length + fallTime * BELT_SPEED

  return { length, fallTime, path, count: Math.max(1, Math.round(path / GAP)) }
}
