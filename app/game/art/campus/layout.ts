import { ROWS, TILE } from '../../constants'
import { CANOPY as CANOPY_TILES, HQ_DOOR_COL, HQ_DOOR_TOP_ROW, YARD_END } from '../../level'

export const FLOOR = (ROWS - 2) * TILE
export const ROOF_Y = 32
export const CUT_X = HQ_DOOR_COL * TILE
export const DOOR_TOP = HQ_DOOR_TOP_ROW * TILE

export const PLAZA_LEFT = YARD_END
export const WING = { left: 624, right: CUT_X, topLeft: 660 }
export const TOP_FLOOR = { top: 52, bottom: 75 }
export const MIDDLE_FLOOR = { top: 80, bottom: 102 }
export const LOBBY = { top: 108, bottom: 157 }

export const FORGE_BOARD = { x: 688, y: 34, width: 118, height: 15 }
export const MAST = { x: 818, top: 13 }

export const KIOSK = { left: 672, right: 704, roof: 7 * TILE }
export const CARPORT = { left: 720, right: 768, roof: 5 * TILE }
export const CANOPY = { left: CANOPY_TILES.from * TILE, right: CUT_X, top: CANOPY_TILES.row * TILE }

export const SCULPTURE_X = 494
export const PALMS = [{ x: 266, height: 82 }, { x: 352, height: 92 }, { x: 446, height: 80 }, { x: 544, height: 98 }, { x: 590, height: 76 }]
export const FAIRY_LIGHTS = [{ x: 267, y: 78 }, { x: 353, y: 74 }, { x: 447, y: 84 }, { x: 545, y: 76 }, { x: 591, y: 88 }, { x: 626, y: 78 }]
