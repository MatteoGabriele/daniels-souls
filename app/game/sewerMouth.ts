import { TILE } from './constants'
import { areaAt, SHAFT_COL } from './level'

const SHAFT_X = SHAFT_COL * TILE
const ROCK_EDGE = SHAFT_X - TILE

export const isPastShaft = (x: number) =>
  areaAt(x) === 'sewer' || (areaAt(x) === 'forge' && x < SHAFT_X)

export const cameraStart = (x: number) => {
  if (areaAt(x) === 'forge' && x >= SHAFT_X) {
    return ROCK_EDGE
  }

  return -Infinity
}
