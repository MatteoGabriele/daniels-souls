import { ROWS, TILE } from '../../constants'
import { FULL_WATER } from '../../tankWater'
import { crabHall, crabPerch, crabTank, LOFT, LOFT_X, ventValve } from '../../level'

export const ROOM = {
  left: LOFT_X,
  right: LOFT.right * TILE,
  top: 2 * TILE,
  back: 160,
  floor: (ROWS - 2) * TILE,
  front: 168,
  ceiling: 57,
}

export const DUCT = { y: 42, height: 20 }

const COLUMN_OFFSETS = [198, 466, 830]

export const COLUMNS = COLUMN_OFFSETS.map((dx) => LOFT_X + dx)
export const COLUMN_WIDTH = 16

export const AIR_FANS = [
  { x: LOFT_X + 128, y: 98, radius: 14 },
  { x: LOFT_X + 886, y: 98, radius: 9 },
]

export const MAIN_FAN = { x: LOFT_X + 952, y: 102, radius: 20 }
export const VALVE = { wheelY: 148, radius: 4, gaugeY: 137 }

export const INTAKE = { x: LOFT_X + 26, y: 88, width: 42, height: 42 }

export const TANK = { ...crabTank, water: FULL_WATER, sand: crabPerch.y }

export const FRAME = {
  left: TANK.left - 6,
  right: TANK.right + 6,
  top: TANK.top - 5,
  bottom: TANK.bottom + 4,
}

export const LEAK = { x: TANK.left + 7, from: TANK.bottom + 3, stream: ROOM.floor + 4 }
export const GEAR_SIGN = { x: LOFT_X + 712, y: 102 }

export const BULBS = {
  left: COLUMNS[1] ?? crabHall.left,
  right: COLUMNS[2] ?? crabHall.right,
  y: 64,
  sag: 5,
  spans: 3,
  gap: 13,
}

export const TUBES = [
  { x: LOFT_X + 66, seed: 3 },
  { x: LOFT_X + 1010, seed: 11 },
]

type Tint = [number, number, number]

const night: Tint = [5, 12, 30]
const lamp: Tint = [46, 22, 5]
const screen: Tint = [8, 22, 48]
const water: Tint = [0, 34, 46]
const violet: Tint = [26, 8, 44]

const LIGHT_OFFSETS = [60, 300, 560, 740, 900]

export const LOFT_LIGHTS = [
  ...LIGHT_OFFSETS.map((dx) => ({
    x: LOFT_X + dx,
    y: 40,
    radius: 76,
    strength: 0.3,
    tint: night,
  })),
  { x: LOFT_X + 130, y: 100, radius: 84, strength: 0.34, tint: night },
  { x: crabHall.left + 20, y: 100, radius: 84, strength: 0.4, tint: violet },
  { x: crabPerch.x, y: 118, radius: 130, strength: 0.6, tint: water },
  { x: GEAR_SIGN.x, y: 104, radius: 66, strength: 0.42, tint: violet },
  { x: MAIN_FAN.x, y: 100, radius: 96, strength: 0.42, tint: screen },
  { x: ventValve.x, y: 132, radius: 46, strength: 0.44, tint: lamp },
]
