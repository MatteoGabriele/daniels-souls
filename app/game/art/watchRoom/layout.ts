import { WATCH_ROOM, WATCH_ROOM_X, watchHatch } from '../../level'
import { TILE } from '../../constants'
import { DESK } from '../adminCorner/layout'
import type { Light } from '../lighting'

export const LEFT = (WATCH_ROOM.left + 1) * TILE
export const RIGHT = WATCH_ROOM.right * TILE
export const ROOF = WATCH_ROOM.ceiling * TILE
export const FLOOR = watchHatch.y
export const TRAY_Y = 88
export const RISER_X = WATCH_ROOM_X + 172
export const RISER = { left: RISER_X - 12, right: RISER_X + 13 }
export const BUCKET_X = WATCH_ROOM_X + 314
export const CONSOLE = { left: WATCH_ROOM_X + 11, width: 73, top: DESK.top }
export const RACK_TOP = 110
export const SCREEN = { width: 12, height: 9 }

export const SCREENS = Array.from({ length: 8 }, (_, i) => ({
  x: WATCH_ROOM_X + 14 + (i % 4) * 17,
  y: RACK_TOP + 3 + Math.floor(i / 4) * 13,
}))

const REEL_COLUMNS = [CONSOLE.left + 55, CONSOLE.left + 64]

export const REELS = REEL_COLUMNS.map((x) => ({ x, y: 155 }))
export const LOOM = ['#3a7ae0', '#c8962e', '#4aa060', '#c04a3a', '#8a8f9c', '#2c5cb0']
export const strandX = (i: number) => RISER_X - 6 + i * 2
export const strandY = (i: number) => TRAY_Y + 5 - i

export const WATCH_ROOM_LIGHTS: Light[] = [
  { x: CONSOLE.left + 36, y: 126, radius: 74, strength: 0.8, tint: [10, 44, 36] },
  { x: watchHatch.x, y: 134, radius: 40, strength: 0.4, tint: [36, 12, 4] },
  { x: RISER_X, y: ROOF, radius: 42, strength: 0.5, tint: [10, 26, 48] },
  { x: RISER_X, y: 20, radius: 60, strength: 0.6, tint: [10, 26, 48] },
]
