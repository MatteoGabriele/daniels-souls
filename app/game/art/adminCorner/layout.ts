import { TILE } from '../../constants'
import { ADMIN_CORNER, plushSpot, WATCH_ROOM } from '../../level'

export const LEFT = ADMIN_CORNER.left * TILE
export const WIDTH = ADMIN_CORNER.cols * TILE
export const TOP = WATCH_ROOM.ceiling * TILE

export const ROOM = {
  left: (WATCH_ROOM.left + 1) * TILE - LEFT,
  right: WATCH_ROOM.right * TILE - LEFT,
}

export const FLOOR = plushSpot.y

export const DESK = { left: 20, width: 48, top: 149 }

export const SCREENS = [
  { x: 24, y: 137 },
  { x: 42, y: 137 },
] as const

export const SCREEN = { width: 16, height: 10 }
export const CHAIR_X = 38
export const RACK = { left: 76, width: 16, top: 133 }

const CORNER_LAMPS = [
  { x: 42, y: 140, radius: 50, strength: 0.58, tint: [18, 40, 56] },
  { x: 46, y: 116, radius: 40, strength: 0.36, tint: [26, 20, 10] },
  { x: 86, y: 140, radius: 36, strength: 0.44, tint: [14, 30, 44] },
  { x: 84, y: 114, radius: 30, strength: 0.34, tint: [10, 16, 24] },
  { x: 114, y: 144, radius: 32, strength: 0.42, tint: [16, 14, 14] },
  { x: 158, y: 134, radius: 46, strength: 0.5, tint: [40, 24, 6] },
  { x: 190, y: 134, radius: 46, strength: 0.46, tint: [40, 24, 6] },
]

export const CORNER_LIGHTS = CORNER_LAMPS.map(
  ({ x, tint: [red = 0, green = 0, blue = 0], ...light }) => ({
    ...light,
    x: LEFT + x,
    tint: [red, green, blue] as [number, number, number],
  }),
)
