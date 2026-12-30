import { LOFT_X } from '../../../level'
import { ROOM } from '../layout'

export const FLOOR = ROOM.floor
export const COUNTER = { x: LOFT_X + 729, width: 54, top: 148 }
export const BURNER = { x: COUNTER.x + 13, top: COUNTER.top - 4 }
export const HOOD = { x: BURNER.x + 5, y: 127 }
export const PANTRY = { x: LOFT_X + 789 }
export const BEER = { x: LOFT_X + 696 }

type Tint = [number, number, number]

const warm: Tint = [48, 26, 8]

export const KITCHEN_LIGHTS = [
  { x: COUNTER.x + 30, y: 134, radius: 56, strength: 0.62, tint: warm },
  { x: PANTRY.x + 16, y: 138, radius: 42, strength: 0.44, tint: warm },
  { x: BEER.x + 14, y: 146, radius: 36, strength: 0.4, tint: warm },
]
