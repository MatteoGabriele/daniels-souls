import type { AgentModel } from './agentModels'
import { COLS, MAIN_COLS, ROWS, TILE, WORLD_HEIGHT } from './constants'

export type Tile = '.' | '#' | '=' | '-' | '~' | '*'

export interface Point {
  x: number
  y: number
}

export interface GroundMessage extends Point {
  text: string
}

export interface SoulCache {
  id: number
  col: number
  row?: number
  count: number
}

export interface AgentSpawn {
  col: number
  row?: number
  model: AgentModel
}

const grid: Tile[][] = Array.from({ length: ROWS }, () => Array<Tile>(COLS).fill('.'))

function setTile(col: number, row: number, tile: Tile): void {
  const line = grid[row]

  if (line && col >= 0 && col < COLS) {
    line[col] = tile
  }
}

function ground(from: number, to: number, height: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - height; row < ROWS; row++) {
      setTile(col, row, '#')
    }
  }
}

function ceiling(from: number, to: number, height: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = 0; row < height; row++) {
      setTile(col, row, '#')
    }
  }
}

function wall(col: number, fromRow: number, toRow: number): void {
  for (let row = fromRow; row <= toRow; row++) {
    setTile(col, row, '#')
  }
}

function hole(col: number): void {
  for (let row = ROWS - 2; row < ROWS; row++) {
    setTile(col, row, '.')
  }
}

function platform(from: number, to: number, row: number): void {
  for (let col = from; col <= to; col++) {
    setTile(col, row, '=')
  }
}

function tray(from: number, to: number, row: number): void {
  for (let col = from; col <= to; col++) {
    setTile(col, row, '-')
  }
}

function catwalk(from: number, to: number, row: number): void {
  for (let col = from; col <= to; col++) {
    setTile(col, row, '~')
  }
}

function lava(from: number, to: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - 2; row < ROWS; row++) {
      setTile(col, row, '*')
    }
  }
}

export const YARD = { left: 25, right: 40 }
export const TRAPDOOR_COL = 187
export const SHAFT_COL = 215
export const HQ_DOOR_COL = 99
export const HQ_WALL_TOP_ROW = 3
export const HQ_DOOR_TOP_ROW = 8
export const CANOPY = { from: 96, to: 98, row: 7 }
export const SERVER_HALL_COL = 152
export const SERVER_WALL_COL = 151
export const DATA_CENTER_WALL_COL = 311
export const CLIFF_COL = 310
export const BAY_TOP_ROW = 7
export const CAVE_MOUTH_COL = 272
export const CAVE_END_COL = 260
export const HALL_WALL_COL = 191
export const TRAY_ROW = 4
export const TRAY_START_COL = 166
export const TAPE_SHELF = { from: 153, to: 155, row: 8 }
export const DUCT_FLOOR_ROW = 6
export const JUNCTION_COL = 177
export const RETURN_DUCT = { left: MAIN_COLS, exit: 379, right: 397, floorRow: 8 }
export const QUENCH = { left: 398, right: 441 }
export const QUENCH_DOOR_COLS = { left: 401, right: 438 }
export const DUCT = { left: 442, exit: 456, right: 467, floorRow: 8 }
export const DUCT_GRATE = { x: (DUCT.left + 1) * TILE + 70, width: 35 }
export const SERVICE = { left: 468, right: 505 }
export const ATTIC = { left: 506, right: 530 }
export const ROOF = { left: 531, right: 558 }
const ARCHIVE_VIEW_COL = 559
export const ARCHIVE = { left: 561, right: 653 }
export const PARTY_END_COL = 578
export const PIT = { left: 586, right: 619 }
export const DEPOT = { left: 618, right: ARCHIVE.right }
export const LOFT = { left: ARCHIVE.right + 1, right: ARCHIVE.right + 68 }
export const WATCH_ROOM = { left: LOFT.right + 1, right: COLS - 1, ceiling: 5 }
export const ADMIN_CORNER = { left: WATCH_ROOM.left + 6, cols: 14 }
export const SEWER = { left: HALL_WALL_COL + 1, right: SHAFT_COL - 1, ceiling: 6 }
export const DUCTS = [DUCT, RETURN_DUCT]
export const ROOFTOP_OPEN: boolean = false

ground(0, YARD.left, 12)
ground(0, 98, 2)
platform(89, 90, 7)
platform(92, 94, 5)
tray(CANOPY.from, CANOPY.to, CANOPY.row)

wall(HQ_DOOR_COL, HQ_WALL_TOP_ROW, HQ_DOOR_TOP_ROW - 1)
wall(SERVER_WALL_COL, 3, ROWS - 1)
ground(99, 190, 2)
platform(105, 108, 8)
ground(135, 136, 4)
platform(137, 139, 6)
ground(175, 176, 3)
platform(JUNCTION_COL, JUNCTION_COL, 8)
platform(TAPE_SHELF.from, TAPE_SHELF.to, TAPE_SHELF.row)
tray(TRAY_START_COL, HALL_WALL_COL - 1, TRAY_ROW)
tray(HALL_WALL_COL - 1, HALL_WALL_COL - 1, DUCT_FLOOR_ROW)
hole(TRAPDOOR_COL)
ground(HALL_WALL_COL, SEWER.left, 12)
ground(SEWER.left, SEWER.right, 2)
ceiling(SEWER.left, SEWER.right, SEWER.ceiling)

ceiling(SHAFT_COL + 2, 237, 4)
ceiling(238, 258, 2)
ceiling(259, CAVE_MOUTH_COL - 1, 5)
ground(215, 226, 2)
lava(227, 232)
ground(229, 230, 3)
ground(233, 241, 2)
lava(242, 246)
ground(247, 248, 2)
lava(249, 256)
ground(257, 267, 2)
ground(268, 269, 3)
ground(270, 271, 4)

ground(CAVE_MOUTH_COL, 279, 4)
ground(282, 288, 3)
platform(284, 286, 4)
lava(289, 291)
ground(292, 310, 2)

ground(311, 361, 2)
wall(CLIFF_COL, 0, BAY_TOP_ROW - 1)
wall(DATA_CENTER_WALL_COL, 1, BAY_TOP_ROW - 1)
ground(361, 361, 12)

catwalk(116, 118, 7)
catwalk(120, 130, 5)

catwalk(238, 239, 8)
catwalk(240, 244, 6)
catwalk(247, 251, 6)
catwalk(254, 258, 6)

const walledRooms = [ARCHIVE, QUENCH, SERVICE, ATTIC, LOFT]

for (const room of walledRooms) {
  ground(room.left, room.right, 2)
  ceiling(room.left, room.right, 2)
  wall(room.left, 0, ROWS - 1)
  wall(room.right, 0, ROWS - 1)
}

ground(WATCH_ROOM.left, WATCH_ROOM.right, 2)
ceiling(WATCH_ROOM.left, WATCH_ROOM.right, WATCH_ROOM.ceiling)

const watchRoomWalls = [WATCH_ROOM.left, WATCH_ROOM.right]

for (const col of watchRoomWalls) {
  wall(col, 0, ROWS - 1)
}

catwalk(ATTIC.left + 5, ATTIC.left + 8, 8)
catwalk(ATTIC.left + 11, ATTIC.left + 15, 6)
ground(ATTIC.left + 18, ATTIC.left + 23, 5)

ground(ROOF.left, ROOF.right, 2)

const roofWalls = [ROOF.left, ROOF.right]

for (const col of roofWalls) {
  wall(col, 9, ROWS - 1)
}

for (const duct of DUCTS) {
  ceiling(duct.left, duct.right, ROWS)

  for (let col = duct.left + 1; col < duct.exit; col++) {
    setTile(col, duct.floorRow - 1, '.')
  }
}

ceiling(ARCHIVE_VIEW_COL, ARCHIVE.left, ROWS)
catwalk(DEPOT.left + 2, DEPOT.left + 6, 5)
ground(DEPOT.left + 8, DEPOT.left + 9, 4)
catwalk(DEPOT.left + 12, DEPOT.left + 15, 7)
catwalk(DEPOT.left + 17, DEPOT.left + 22, 4)
catwalk(DEPOT.left + 24, DEPOT.left + 28, 7)

ground(406, 408, 4)
catwalk(410, 415, 7)
catwalk(418, 426, 5)
ground(430, 432, 3)

export function tileAt(col: number, row: number): Tile {
  return grid[row]?.[col] ?? '.'
}

const isFloorTile = (tile: Tile) => tile === '#' || tile === '='

export function floorY(col: number): number {
  for (let row = 1; row < ROWS; row++) {
    if (isFloorTile(tileAt(col, row)) && tileAt(col, row - 1) === '.') {
      return row * TILE
    }
  }

  return WORLD_HEIGHT
}

export const standY = (col: number, row?: number) => (row === undefined ? floorY(col) : row * TILE)

const atColumn = (col: number): Point => ({ x: col * TILE + 8, y: floorY(col) })

const serviceStation: Point = { x: (SERVICE.left + 1) * TILE + 178, y: floorY(SERVICE.left + 12) }

const terminalCols = [102, 218, 293]

export const terminals: Point[] = [...terminalCols.map(atColumn), serviceStation]

export const startSpot: Point = atColumn(YARD.left + 7)

export const firstSoul: Point = atColumn(YARD.left + 13)

export const matteoBush: Point = atColumn(62)

export const warningCan: Point = { x: 4876, y: floorY(304) }

export const tippedCan: Point = { x: warningCan.x - 89, y: warningCan.y }

const spawn = (model: AgentModel, col: number, row?: number): AgentSpawn => ({ model, col, row })

export const agentSpawns: AgentSpawn[] = [
  spawn('autocompleter', 84),
  spawn('autocompleter', 96),
  spawn('orchestrator', 112),
  spawn('orchestrator', 129),
  spawn('orchestrator', 140),
  spawn('scraper', 123, 4),
  spawn('spammer', 128, 5),
  spawn('spammer', 173),
  spawn('spammer', 180),
  spawn('spammer', 183),
  spawn('refactorer', 224),
  spawn('raw', 234),
  spawn('raw', 240),
  spawn('scraper', 242, 4),
  spawn('scraper', 253, 4),
  spawn('refactorer', 257, 6),
  spawn('refactorer', 263),
  spawn('raw', 266),
  spawn('orchestrator', 275),
  spawn('refactorer', 278),
  spawn('scraper', 282, 6),
  spawn('refactorer', 283),
  spawn('refactorer', 287),
  spawn('raw', 412),
  spawn('scraper', 416, 5),
  spawn('raw', 420),
  spawn('raw', 428),
  spawn('spammer', ATTIC.left + 13),
  spawn('scraper', ATTIC.left + 9, 4),
  spawn('refactorer', ATTIC.left + 19),
]

export const LAVA_Y = (ROWS - 2) * TILE + 8

export const isLava = (col: number) => tileAt(col, ROWS - 1) === '*'

export interface Span {
  left: number
  right: number
}

export function tileSpans(test: (col: number) => boolean): Span[] {
  const spans: Span[] = []

  for (let col = 0; col < COLS; col++) {
    if (!test(col)) {
      continue
    }

    const last = spans[spans.length - 1]

    if (last && last.right === col * TILE) {
      last.right += TILE
    } else {
      spans.push({ left: col * TILE, right: (col + 1) * TILE })
    }
  }

  return spans
}

export interface SlabPath {
  center: number
  amplitude: number
  width: number
  speed: number
  phase: number
}

export const lavaSlabs: SlabPath[] = [
  { center: 3912, amplitude: 16, width: 30, speed: 1.1, phase: 0 },
  { center: 4020, amplitude: 12, width: 28, speed: 1.3, phase: Math.PI },
  { center: 4078, amplitude: 12, width: 28, speed: 1.3, phase: 0 },
]

const HIDDEN_SOULS: Omit<SoulCache, 'id'>[] = [
  { col: 93, count: 2 },
  { col: 138, count: 2 },
  { col: 247, row: 10, count: 1 },
  { col: 284, count: 2 },
  { col: 285, count: 2 },
  { col: 286, count: 2 },
  { col: 130, row: 5, count: 2 },
  { col: 249, row: 6, count: 2 },
  { col: 258, row: 6, count: 2 },
  { col: 414, row: 7, count: 2 },
  { col: 431, count: 1 },
  { col: 154, row: TAPE_SHELF.row, count: 2 },
]

export const soulCaches: SoulCache[] = HIDDEN_SOULS.map((cache, id) => ({ ...cache, id }))

export const groundMessages: GroundMessage[] = (
  [
    [72, 'Punch with J or X.'],
    [104, 'Tap a direction twice to dash. A dash goes through attacks.'],
  ] satisfies [number, string][]
).map(([col, text]) => ({ ...atColumn(col), text }))

export function groundMessageNear(point: Point): GroundMessage | undefined {
  const nearMessage = groundMessages.find((message) => {
    const isBeside = Math.abs(point.x - message.x) < 15
    const isLevel = Math.abs(point.y - message.y) < 4

    return isBeside && isLevel
  })

  return nearMessage
}

export const trapdoor: Point = { x: TRAPDOOR_COL * TILE + 8, y: floorY(TRAPDOOR_COL - 1) }

export const vent: Point = { x: HALL_WALL_COL * TILE, y: TRAY_ROW * TILE }

export const catSpot: Point = { x: vent.x + 6, y: vent.y - 1 }

export const liftSpot: Point = atColumn(500)

export const jamesSpot: Point = { x: liftSpot.x - 94, y: liftSpot.y }

export const JAMES_HEAP_COL = Math.floor((jamesSpot.x - 60) / TILE) + 1

export const ropeSpot: Point = { x: 2085, y: 5 * TILE }

export const atticHole: Point = atColumn(ATTIC.left + 2)

export const atticDoor: Point = atColumn(ATTIC.left + 22)

export const roofDoor: Point = atColumn(ROOF.left + 4)

export const archiveLift: Point = atColumn(DEPOT.left + 32)

export const denVent: Point = { x: (ARCHIVE.left + 1) * TILE, y: floorY(ARCHIVE.left + 1) }

export const pineappleSpot: Point = { x: denVent.x + 120, y: denVent.y }

export const boomboxSpot: Point = { x: denVent.x + 119, y: denVent.y - 38 }

export const cordSpot = { x: denVent.x + 2, y: 145, floor: denVent.y }

export const rackHatch = { x: 3045, y: floorY(HALL_WALL_COL - 1), width: 14, height: 16 }

export const grilleSpot: Point = { x: HALL_WALL_COL * TILE, y: DUCT_FLOOR_ROW * TILE }

export const serviceGrille: Point = { x: (SERVICE.left + 1) * TILE, y: floorY(SERVICE.left + 1) }

export const hatchLadder: Point = { x: trapdoor.x + 1, y: trapdoor.y }

export const shaftLadder: Point = { x: SHAFT_COL * TILE + 7, y: floorY(SHAFT_COL) }

export const LOFT_X = (LOFT.left + 1) * TILE

export const hallLadder: Point = { x: 2528, y: floorY(158) }

export const looseWire: Point = { x: 2578, y: 57 }

export const ceilingLeak = { x: 2517, y: 47, floor: hallLadder.y }

export const plushSpot: Point = { x: ADMIN_CORNER.left * TILE + 46, y: floorY(ADMIN_CORNER.left) }

export const wallPad = { x: ADMIN_CORNER.left * TILE + 113, y: 141, floor: plushSpot.y }

export const loftHatch: Point = { x: LOFT_X + 40, y: floorY(LOFT.left + 3) }

export const crabHall = { left: LOFT_X + 480, right: LOFT_X + 828 }

export const crabPerch: Point = { x: LOFT_X + 604, y: 146 }

export const crabTank = { left: crabPerch.x - 78, right: crabPerch.x + 78, top: 74, bottom: 150 }

export const ventValve: Point = { x: LOFT_X + 1024, y: loftHatch.y }

export const SEWER_X = SEWER.left * TILE

export const UNDERGROUND_X = SEWER_X

export const sewerHatch: Point = { x: SEWER_X + 56, y: floorY(SEWER.left + 2) }

export const WATCH_ROOM_X = WATCH_ROOM.left * TILE + 8

export const watchHatch: Point = { x: WATCH_ROOM_X + 342, y: floorY(WATCH_ROOM.left + 1) }

const FLOOR_Y = (ROWS - 2) * TILE

export const hqEntrance: Point = { x: HQ_DOOR_COL * TILE + 8, y: FLOOR_Y }

export const mainDoors = {
  officeEnd: { x: 2392, y: FLOOR_Y },
  servers: { x: 2680, y: FLOOR_Y },
}

const closedRooms = [RETURN_DUCT, QUENCH, DUCT, SERVICE, ATTIC, ROOF]
const upperRooms = [LOFT, WATCH_ROOM]

const CAMERA_ZONES: Span[] = [
  { left: YARD.left * TILE, right: SERVER_HALL_COL * TILE },
  { left: SERVER_WALL_COL * TILE, right: UNDERGROUND_X },
  { left: UNDERGROUND_X, right: DATA_CENTER_WALL_COL * TILE },
  { left: DATA_CENTER_WALL_COL * TILE, right: MAIN_COLS * TILE },
  ...closedRooms.map((room) => ({
    left: room.left * TILE,
    right: (room.right + 1) * TILE,
  })),
  { left: ARCHIVE_VIEW_COL * TILE, right: LOFT.left * TILE },
  ...upperRooms.map((room) => ({ left: room.left * TILE, right: (room.right + 1) * TILE })),
]

export function zoneAt(x: number): Span {
  return CAMERA_ZONES.find((zone) => x < zone.right) ?? { left: 0, right: COLS * TILE }
}

export const arena = { left: DATA_CENTER_WALL_COL, right: 344 }

export const BOSS_X = (arena.left + 14) * TILE

export const mainPlug: Point = atColumn(350)

export const socket: Point = { x: mainPlug.x + 4, y: mainPlug.y - 64 }

export const YARD_LEFT = YARD.left * TILE

export const YARD_END = (YARD.right + 1) * TILE

export const BACK_DOOR_X = YARD_LEFT + 36

export type Area =
  | 'yard'
  | 'campus'
  | 'office'
  | 'servers'
  | 'forge'
  | 'peaks'
  | 'dataCenter'
  | 'archive'
  | 'quench'
  | 'duct'
  | 'service'
  | 'attic'
  | 'roof'
  | 'loft'
  | 'sewer'
  | 'watchRoom'

const areaStarts: [Area, number][] = [
  ['yard', 0],
  ['campus', YARD.right + 1],
  ['office', HQ_DOOR_COL + 1],
  ['servers', SERVER_HALL_COL],
  ['sewer', SEWER.left],
  ['forge', SEWER.right],
  ['peaks', CAVE_MOUTH_COL],
  ['dataCenter', DATA_CENTER_WALL_COL],
  ['duct', RETURN_DUCT.left],
  ['quench', QUENCH.left],
  ['duct', DUCT.left],
  ['service', SERVICE.left],
  ['attic', ATTIC.left],
  ['roof', ROOF.left],
  ['archive', ARCHIVE_VIEW_COL],
  ['loft', LOFT.left],
  ['watchRoom', WATCH_ROOM.left],
]

export function areaAt(x: number): Area {
  let found: Area = 'yard'

  for (const [area, col] of areaStarts) {
    if (x >= col * TILE) {
      found = area
    }
  }

  return found
}
