import { ROWS, TILE } from '../../constants'
import { SERVER_HALL_COL, TAPE_SHELF, TRAY_START_COL } from '../../level'

type Tint = [number, number, number]

export const FLOOR = (ROWS - 2) * TILE
export const ROOM = { left: SERVER_HALL_COL * TILE, right: TRAY_START_COL * TILE }

export const SHELF = {
  left: TAPE_SHELF.from * TILE,
  right: (TAPE_SHELF.to + 1) * TILE,
  top: TAPE_SHELF.row * TILE,
}

export const MACHINE = { width: 15, height: 29, reel: 4 }
const MACHINE_OFFSETS = [124, 140, 156]

export const MACHINES = MACHINE_OFFSETS.map((dx) => ROOM.left + dx)
export const DESK = { left: ROOM.left + 178, width: 38, top: FLOOR - 12 }
export const LAMP = { x: DESK.left + 30, y: DESK.top - 12 }
export const TERMINAL = { x: DESK.left + 5, y: DESK.top - 10, width: 12, height: 9 }
export const STEEL = { light: '#7a8494', body: '#4a5260', dark: '#262b35' }

const amber: Tint = [44, 24, 4]
const cold: Tint = [4, 14, 20]

export const TAPE_ROOM_LIGHTS = [
  { x: LAMP.x - 3, y: LAMP.y + 8, radius: 50, strength: 0.62, tint: amber },
  { x: LAMP.x - 3, y: DESK.top, radius: 22, strength: 0.4, tint: amber },
  { x: ROOM.left + 146, y: FLOOR - 18, radius: 40, strength: 0.42, tint: cold },
  { x: ROOM.left + 90, y: 84, radius: 120, strength: 0.24, tint: cold },
  { x: (SHELF.left + SHELF.right) / 2, y: FLOOR - 16, radius: 40, strength: 0.26, tint: cold },
]
