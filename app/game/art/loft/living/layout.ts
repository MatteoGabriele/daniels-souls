import { COLUMN_WIDTH, COLUMNS, ROOM } from '../layout'

const [before = 0, after = 0] = COLUMNS

export const LIVING = { left: before + COLUMN_WIDTH, right: after, floor: ROOM.floor }

const at = (dx: number) => LIVING.left + dx
export const PLANKS = { x: at(2), width: 68, top: 97 }
export const BED = { x: at(4), width: 53 }
export const TABLE = { x: at(59), width: 9, top: 150 }
export const BOOKCASE = { x: at(71), width: 22, top: 121 }
export const BOARD = { x: at(96), y: 90, width: 84, height: 53 }
export const SIDEBOARD = { x: at(105), width: 66, top: 151 }
export const DESK = { x: at(183), width: 49, top: 148 }
export const RACK = { x: at(233), width: 16, top: 130 }
export const EMBLEM = { x: at(195), y: 98, width: 26 }

export const SCREENS = {
  laptop: { x: DESK.x + 3, y: 141, width: 9, height: 6 },
  wide: { x: DESK.x + 15, y: 135, width: 18, height: 10 },
  tall: { x: DESK.x + 36, y: 133, width: 7, height: 12 },
}

type Tint = [number, number, number]

const lamp: Tint = [46, 24, 6]
const screen: Tint = [12, 30, 56]

export const HOME_LIGHTS = [
  { x: at(32), y: 112, radius: 46, strength: 0.4, tint: lamp },
  { x: BED.x + 14, y: 144, radius: 34, strength: 0.5, tint: lamp },
  { x: TABLE.x + 4, y: 146, radius: 52, strength: 0.6, tint: lamp },
  { x: BOOKCASE.x + 11, y: 136, radius: 40, strength: 0.34, tint: lamp },
  { x: BOARD.x + 20, y: 112, radius: 52, strength: 0.44, tint: lamp },
  { x: BOARD.x + 64, y: 112, radius: 52, strength: 0.44, tint: lamp },
  { x: BOARD.x + 42, y: 154, radius: 46, strength: 0.36, tint: lamp },
  { x: DESK.x + 24, y: 142, radius: 54, strength: 0.56, tint: screen },
  { x: EMBLEM.x + 13, y: 109, radius: 50, strength: 0.4, tint: screen },
  { x: RACK.x + 8, y: 142, radius: 34, strength: 0.4, tint: screen },
]
