import { clamp } from '#engine/math'
import { FLOOR_Y, TILE } from '../../constants'
import { SERVER_HALL_COL, UNDERGROUND_X } from '../../level'
import { CEILING_Y } from '../headquarters'
import { viewport } from '../../viewport'

export const FLOOR = FLOOR_Y

export const HALL = {
  left: SERVER_HALL_COL * TILE,
  right: UNDERGROUND_X - TILE,
  top: CEILING_Y,
  bottom: FLOOR,
}

export const HORIZON = 108
export const FOCAL = 160
export const DEPTH = { front: 1.3, end: 4, wall: 4.6 }
export const ROW = { first: 2117, pitch: 64, width: 22, top: 84 }
export const AISLE_WIDTH = ROW.pitch - ROW.width

export interface Eye {
  x: number
  left: number
}

export const eyeAt = (viewX: number): Eye => ({ x: viewX + viewport.width / 2, left: viewX })
export const projectX = (eye: Eye, x: number, depth: number) => eye.x + (x - eye.x) / depth
export const projectY = (y: number, depth: number) => HORIZON + (y - HORIZON) / depth
export const rowLeft = (index: number) => ROW.first + index * ROW.pitch
export const aisleCenter = (index: number) => rowLeft(index) + ROW.width + AISLE_WIDTH / 2
export const aisleAt = (x: number) => Math.floor((x - ROW.first) / ROW.pitch)
export const isCold = (aisle: number) => aisle % 2 === 0
export const haze = (depth: number) => clamp((depth - 1) / (DEPTH.wall - 1))

export interface RackHit {
  depth: number
  aisle: number
}

export function castToRacks(eye: Eye, screenX: number): RackHit {
  const slope = screenX + 0.5 - eye.x
  const x = eye.x + slope * DEPTH.front
  const aisle = aisleAt(x)

  if (x - rowLeft(aisle) < ROW.width) {
    return { depth: DEPTH.front, aisle }
  }

  let edge: number

  if (slope > 0) {
    edge = rowLeft(aisle + 1)
  } else {
    edge = rowLeft(aisle) + ROW.width
  }

  const depth = (edge - eye.x) / slope

  return { depth: depth < DEPTH.end ? depth : DEPTH.wall, aisle }
}
