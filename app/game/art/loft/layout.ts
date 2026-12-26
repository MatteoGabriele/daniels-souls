import { ROWS, TILE } from '../../constants'
import { crabHall, crabPerch, crabTank, LOFT, LOFT_X, ventValve } from '../../level'

export const ROOM = { left: LOFT_X, right: LOFT.right * TILE, top: 2 * TILE, back: 138, floor: (ROWS - 2) * TILE, front: 168, ceiling: 57 }
export const EYE_Y = 100
export const DUCT = { y: 42, height: 20 }

export const COLUMNS = [198, 356, 626, 990].map((dx) => LOFT_X + dx)
export const COLUMN_WIDTH = 16

export const AIR_FANS = [{ x: LOFT_X + 128, y: 98, radius: 14 }, { x: LOFT_X + 1046, y: 98, radius: 9 }]
export const MAIN_FAN = { x: LOFT_X + 1112, y: 102, radius: 20 }
export const VALVE = { wheelY: 148, radius: 4, gaugeY: 137 }

export const INTAKE = { x: LOFT_X + 26, y: 88, width: 42, height: 42 }

export const NOOK = { x: LOFT_X + 226, lamp: { x: LOFT_X + 284, y: 128 } }
export const PROJECTION = { x: LOFT_X + 392, y: 72, width: 98, height: 63 }
export const DESK = { x: LOFT_X + 502, top: 137, width: 84, floor: 154 }
export const RACK = { x: LOFT_X + 598, top: 110, width: 17, floor: 151 }

export const TANK = { ...crabTank, water: crabTank.top + 6, sand: crabPerch.y }
export const GEAR_SIGN = { x: LOFT_X + 942, y: 96 }
export const CHANNEL = { left: LOFT_X + 628, right: LOFT.right * TILE, top: 171, bottom: 189 }
export const BULBS = { left: COLUMNS[2] ?? crabHall.left, right: COLUMNS[3] ?? crabHall.right, y: 65, sag: 9, spans: 3, gap: 13 }

export const TUBES = [{ x: LOFT_X + 66, seed: 3 }, { x: LOFT_X + 1170, seed: 11 }]

type Tint = [number, number, number]
const night: Tint = [5, 12, 30]
const lamp: Tint = [46, 22, 5]
const screen: Tint = [8, 22, 48]
const water: Tint = [0, 34, 46]
const violet: Tint = [26, 8, 44]

export const LOFT_LIGHTS = [
  ...[60, 300, 470, 720, 900, 1060].map((dx) => ({ x: LOFT_X + dx, y: 40, radius: 76, strength: 0.3, tint: night })),
  { x: LOFT_X + 130, y: 100, radius: 84, strength: 0.34, tint: night },
  { ...NOOK.lamp, radius: 56, strength: 0.5, tint: lamp },
  { x: PROJECTION.x + 49, y: 112, radius: 80, strength: 0.3, tint: screen },
  { x: DESK.x + 32, y: 130, radius: 62, strength: 0.52, tint: screen },
  { x: DESK.x + 70, y: 132, radius: 36, strength: 0.42, tint: lamp },
  { x: crabHall.left + 20, y: 100, radius: 84, strength: 0.4, tint: violet },
  { x: crabPerch.x, y: 118, radius: 130, strength: 0.6, tint: water },
  { x: GEAR_SIGN.x, y: 104, radius: 66, strength: 0.42, tint: violet },
  { x: MAIN_FAN.x, y: 100, radius: 96, strength: 0.42, tint: screen },
  { x: ventValve.x, y: 132, radius: 46, strength: 0.44, tint: lamp },
]
