import { ROWS, TILE } from '../../constants'
import { CANOPY as CANOPY_TILES, HQ_DOOR_COL, HQ_DOOR_TOP_ROW, YARD_END } from '../../level'

export const FLOOR = (ROWS - 2) * TILE
export const ROOF_Y = 32
export const CUT_X = HQ_DOOR_COL * TILE
export const DOOR_TOP = HQ_DOOR_TOP_ROW * TILE

export const PLAZA_LEFT = YARD_END
export const WING = { left: 1376, right: CUT_X, topLeft: 1412 }
export const TOP_FLOOR = { top: 52, bottom: 75 }
export const MIDDLE_FLOOR = { top: 80, bottom: 102 }
export const LOBBY = { top: 108, bottom: 157 }

export const FORGE_BOARD = { x: 1440, y: 34, width: 118, height: 15 }
export const MAST = { x: 1570, top: 13 }

export const KIOSK = { left: 1424, right: 1456, roof: 7 * TILE }
export const CARPORT = { left: 1472, right: 1520, roof: 5 * TILE }
export const CANOPY = { left: CANOPY_TILES.from * TILE, right: CUT_X, top: CANOPY_TILES.row * TILE }

export const HACK_BANNER = { x: 1308, y: FLOOR - 71, width: 88, height: 24 }
export const STREET_SIGN_X = 712
export const SCOOTER_X = 694
export const SCULPTURE_X = 1246

export const PALMS = [
  { x: 690, height: 78 },
  { x: 782, height: 94 },
  { x: 866, height: 80 },
  { x: 946, height: 88 },
  { x: 1052, height: 96 },
  { x: 1104, height: 86 },
  { x: 1198, height: 80 },
  { x: 1296, height: 98 },
]

export const FAIRY_LIGHTS = [
  { x: 691, y: 82 },
  { x: 783, y: 70 },
  { x: 867, y: 82 },
  { x: 947, y: 75 },
  { x: 1053, y: 69 },
  { x: 1105, y: 76 },
  { x: 1199, y: 84 },
  { x: 1297, y: 76 },
  { x: 1378, y: 78 },
]
