import { TILE } from '../../constants'
import { SEWER, SEWER_X, sewerHatch, SHAFT_COL } from '../../level'
import type { Light } from '../lighting'

export const LEFT = SEWER_X + TILE
export const RIGHT = SHAFT_COL * TILE - 10
export const SHAFT_X = SHAFT_COL * TILE
export const ROOF = SEWER.ceiling * TILE
export const FLOOR = sewerHatch.y
export const OUTFLOW_X = SEWER_X + 202
export const SPY = { x: SEWER_X + 88, y: 119 }
export const LEAKS = [SEWER_X + 152, SEWER_X + 288]
export const PIPE_BOTTOM = 110
export const LAMP_Y = 121

type LampKind = 'nervous' | 'dying' | 'slow'

export interface Lamp {
  x: number
  kind: LampKind
}

export const LAMPS: Lamp[] = [
  { x: SEWER_X + 134, kind: 'nervous' },
  { x: SEWER_X + 202, kind: 'dying' },
  { x: SEWER_X + 270, kind: 'slow' },
]

export const SEWER_LIGHTS: Light[] = [
  { x: sewerHatch.x, y: 134, radius: 46, strength: 0.4, tint: [34, 10, 4] },
]
