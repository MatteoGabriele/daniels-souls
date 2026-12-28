import { TILE } from '../constants'
import { jamesSpot } from '../level'

const LEFT = jamesSpot.x - 126

export const DEN = { left: LEFT, ceiling: 2 * TILE, floor: jamesSpot.y }
export const HEAP = { width: 200 }
export const HOVER = { x: jamesSpot.x - 65, y: DEN.floor - 97 }
export const TUBE = { x: HOVER.x, y: DEN.ceiling + 11 }
