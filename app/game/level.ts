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
  if (line && col >= 0 && col < COLS) line[col] = tile
}

function ground(from: number, to: number, height: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - height; row < ROWS; row++) setTile(col, row, '#')
  }
}

function ceiling(from: number, to: number, height: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = 0; row < height; row++) setTile(col, row, '#')
  }
}

function wall(col: number, fromRow: number, toRow: number): void {
  for (let row = fromRow; row <= toRow; row++) setTile(col, row, '#')
}

function hole(col: number): void {
  for (let row = ROWS - 2; row < ROWS; row++) setTile(col, row, '.')
}

function platform(from: number, to: number, row: number): void {
  for (let col = from; col <= to; col++) setTile(col, row, '=')
}

function tray(from: number, to: number, row: number): void {
  for (let col = from; col <= to; col++) setTile(col, row, '-')
}

function catwalk(from: number, to: number, row: number): void {
  for (let col = from; col <= to; col++) setTile(col, row, '~')
}

function lava(from: number, to: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - 2; row < ROWS; row++) setTile(col, row, '*')
  }
}

export const YARD = { left: 25, right: 40 }
export const TRAPDOOR_COL = 173
export const SHAFT_COL = 179
export const HQ_DOOR_COL = 99
export const HQ_WALL_TOP_ROW = 3
export const HQ_DOOR_TOP_ROW = 8
export const CANOPY = { from: 96, to: 98, row: 7 }
export const SERVER_HALL_COL = 152
export const SERVER_WALL_COL = 151
export const DATA_CENTER_WALL_COL = 275
export const CLIFF_COL = 274
export const BAY_TOP_ROW = 7
export const CAVE_MOUTH_COL = 236
export const CAVE_END_COL = 224
export const HALL_WALL_COL = 177
export const TRAY_ROW = 4
export const DUCT_FLOOR_ROW = 6
export const JUNCTION_COL = 163
export const RETURN_DUCT = { left: MAIN_COLS, exit: 343, right: 361, floorRow: 8 }
export const QUENCH = { left: 362, right: 405 }
export const QUENCH_DOOR_COLS = { left: 365, right: 402 }
export const DUCT = { left: 406, exit: 420, right: 431, floorRow: 8 }
export const DUCT_GRATE = { x: (DUCT.left + 1) * TILE + 70, width: 35 }
export const SERVICE = { left: 432, right: 455 }
export const ATTIC = { left: 456, right: 480 }
export const ROOF = { left: 481, right: 508 }
const ARCHIVE_VIEW_COL = 509
export const ARCHIVE = { left: 511, right: 563 }
export const DEPOT = { left: 528, right: ARCHIVE.right }
export const LOFT = { left: ARCHIVE.right + 1, right: COLS - 1 }
export const DUCTS = [DUCT, RETURN_DUCT]
export const ROOFTOP_OPEN: boolean = false

ground(0, YARD.left, 12)
ground(0, 98, 2)
platform(89, 90, 7)
platform(92, 94, 5)
tray(CANOPY.from, CANOPY.to, CANOPY.row)

wall(HQ_DOOR_COL, HQ_WALL_TOP_ROW, HQ_DOOR_TOP_ROW - 1)
wall(SERVER_WALL_COL, 3, ROWS - 1)
ground(99, 176, 2)
platform(105, 108, 8)
ground(135, 136, 4)
platform(137, 139, 6)
ground(161, 162, 3)
platform(JUNCTION_COL, JUNCTION_COL, 8)
tray(SERVER_HALL_COL, HALL_WALL_COL - 1, TRAY_ROW)
tray(HALL_WALL_COL - 1, HALL_WALL_COL - 1, DUCT_FLOOR_ROW)
hole(TRAPDOOR_COL)
ground(HALL_WALL_COL, SHAFT_COL - 1, 12)

ceiling(SHAFT_COL + 2, 201, 4)
ceiling(202, 222, 2)
ceiling(223, CAVE_MOUTH_COL - 1, 5)
ground(179, 190, 2)
lava(191, 196)
ground(193, 194, 3)
ground(197, 205, 2)
lava(206, 210)
ground(211, 212, 2)
lava(213, 220)
ground(221, 231, 2)
ground(232, 233, 3)
ground(234, 235, 4)

ground(CAVE_MOUTH_COL, 243, 4)
ground(246, 252, 3)
platform(248, 250, 4)
lava(253, 255)
ground(256, 274, 2)

ground(275, 325, 2)
wall(CLIFF_COL, 0, BAY_TOP_ROW - 1)
wall(DATA_CENTER_WALL_COL, 1, BAY_TOP_ROW - 1)
ground(325, 325, 12)

catwalk(116, 118, 7)
catwalk(120, 130, 5)

catwalk(202, 203, 8)
catwalk(204, 208, 6)
catwalk(211, 215, 6)
catwalk(218, 222, 6)

for (const room of [ARCHIVE, QUENCH, SERVICE, ATTIC, LOFT]) {
  ground(room.left, room.right, 2)
  ceiling(room.left, room.right, 2)
  wall(room.left, 0, ROWS - 1)
  wall(room.right, 0, ROWS - 1)
}


catwalk(461, 464, 8)
catwalk(467, 471, 6)
ground(474, 479, 5)

ground(ROOF.left, ROOF.right, 2)
for (const col of [ROOF.left, ROOF.right]) wall(col, 9, ROWS - 1)

for (const duct of DUCTS) {
  ceiling(duct.left, duct.right, ROWS)
  for (let col = duct.left + 1; col < duct.exit; col++) setTile(col, duct.floorRow - 1, '.')
}

ceiling(ARCHIVE_VIEW_COL, ARCHIVE.left, ROWS)
catwalk(DEPOT.left + 2, DEPOT.left + 6, 5)
ground(DEPOT.left + 8, DEPOT.left + 9, 4)
catwalk(DEPOT.left + 12, DEPOT.left + 15, 7)
catwalk(DEPOT.left + 17, DEPOT.left + 22, 4)
catwalk(DEPOT.left + 24, DEPOT.left + 28, 7)

ground(370, 372, 4)
catwalk(374, 379, 7)
catwalk(382, 390, 5)
ground(394, 396, 3)

export function tileAt(col: number, row: number): Tile {
  return grid[row]?.[col] ?? '.'
}

const isFloorTile = (tile: Tile) => tile === '#' || tile === '='

export function floorY(col: number): number {
  for (let row = 1; row < ROWS; row++) {
    if (isFloorTile(tileAt(col, row)) && tileAt(col, row - 1) === '.') return row * TILE
  }
  return WORLD_HEIGHT
}

export const standY = (col: number, row?: number) => (row === undefined ? floorY(col) : row * TILE)

const atColumn = (col: number): Point => ({ x: col * TILE + 8, y: floorY(col) })

export const terminals: Point[] = [102, 182, 257].map(atColumn)

export const startSpot: Point = atColumn(YARD.left + 7)

export const firstSoul: Point = atColumn(YARD.left + 13)

export const matteoBush: Point = atColumn(62)

export const warningCan: Point = { x: 4300, y: floorY(268) }

export const tippedCan: Point = { x: warningCan.x - 89, y: warningCan.y }

const spawn = (model: AgentModel, col: number, row?: number): AgentSpawn => ({ model, col, row })

export const agentSpawns: AgentSpawn[] = [
  spawn('autocompleter', 84), spawn('autocompleter', 96),
  spawn('orchestrator', 112), spawn('orchestrator', 129), spawn('orchestrator', 140),
  spawn('scraper', 123, 4), spawn('spammer', 128, 5),
  spawn('spammer', 159), spawn('spammer', 166), spawn('spammer', 169),
  spawn('refactorer', 188), spawn('raw', 198), spawn('raw', 204),
  spawn('scraper', 206, 4), spawn('scraper', 217, 4), spawn('refactorer', 221, 6),
  spawn('refactorer', 227), spawn('raw', 230),
  spawn('orchestrator', 239), spawn('refactorer', 242), spawn('scraper', 246, 6), spawn('refactorer', 247), spawn('refactorer', 251),
  spawn('raw', 376), spawn('scraper', 380, 5), spawn('raw', 384), spawn('raw', 392),
  spawn('spammer', 469), spawn('scraper', 465, 4), spawn('refactorer', 475),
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
    if (!test(col)) continue
    const last = spans[spans.length - 1]
    if (last && last.right === col * TILE) last.right += TILE
    else spans.push({ left: col * TILE, right: (col + 1) * TILE })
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
  { center: 3336, amplitude: 16, width: 30, speed: 1.1, phase: 0 },
  { center: 3444, amplitude: 12, width: 28, speed: 1.3, phase: Math.PI },
  { center: 3502, amplitude: 12, width: 28, speed: 1.3, phase: 0 },
]

const HIDDEN_SOULS: Omit<SoulCache, 'id'>[] = [
  { col: 93, count: 2 }, { col: 138, count: 2 }, { col: 211, row: 10, count: 1 }, { col: 248, count: 2 }, { col: 249, count: 2 }, { col: 250, count: 2 },
  { col: 130, row: 5, count: 2 }, { col: 213, row: 6, count: 2 }, { col: 222, row: 6, count: 2 },
  { col: 378, row: 7, count: 2 }, { col: 395, count: 1 },
]

export const soulCaches: SoulCache[] = HIDDEN_SOULS.map((cache, id) => ({ ...cache, id }))

export const groundMessages: GroundMessage[] = ([
  [72, 'Punch with J or X. The third hit in a row is the hardest.'],
  [104, 'Tap a direction twice to dash. A dash goes through attacks.'],
] satisfies [number, string][]).map(([col, text]) => ({ ...atColumn(col), text }))

export function groundMessageNear(point: Point): GroundMessage | undefined {
  return groundMessages.find((message) => Math.abs(point.x - message.x) < 15 && Math.abs(point.y - message.y) < 4)
}

export const trapdoor: Point = { x: TRAPDOOR_COL * TILE + 8, y: floorY(TRAPDOOR_COL - 1) }

export const vent: Point = { x: HALL_WALL_COL * TILE, y: TRAY_ROW * TILE }

export const catSpot: Point = { x: vent.x + 6, y: vent.y - 1 }

export const liftSpot: Point = atColumn(450)

export const ropeSpot: Point = { x: 2085, y: 5 * TILE }

export const atticHole: Point = atColumn(458)

export const atticDoor: Point = atColumn(478)

export const roofDoor: Point = atColumn(485)

export const archiveLift: Point = atColumn(DEPOT.left + 32)

export const denVent: Point = { x: (ARCHIVE.left + 1) * TILE, y: floorY(ARCHIVE.left + 1) }

export const pineappleSpot: Point = { x: denVent.x + 120, y: denVent.y }

export const boomboxSpot: Point = { x: denVent.x + 119, y: denVent.y - 38 }

export const cordSpot = { x: denVent.x + 2, y: 145, floor: denVent.y }

export const rackHatch = { x: 2821, y: floorY(HALL_WALL_COL - 1), width: 14, height: 16 }

export const grilleSpot: Point = { x: HALL_WALL_COL * TILE, y: DUCT_FLOOR_ROW * TILE }

export const serviceGrille: Point = { x: (SERVICE.left + 1) * TILE, y: floorY(SERVICE.left + 1) }

export const hatchLadder: Point = { x: trapdoor.x + 1, y: trapdoor.y }

export const shaftLadder: Point = { x: SHAFT_COL * TILE + 7, y: floorY(SHAFT_COL) }

export const LOFT_X = (LOFT.left + 1) * TILE

export const ladderLatch: Point = { x: 1906, y: 66 }

export const officeLadder: Point = { x: 1912, y: floorY(119) }

export const loftHatch: Point = { x: LOFT_X + 40, y: floorY(LOFT.left + 3) }

export const crabHall = { left: LOFT_X + 640, right: LOFT_X + 988 }

export const crabPerch: Point = { x: LOFT_X + 812, y: 146 }

export const crabTank = { left: crabPerch.x - 78, right: crabPerch.x + 78, top: 74, bottom: 150 }

export const ventValve: Point = { x: LOFT_X + 1184, y: loftHatch.y }

export const UNDERGROUND_X = (SHAFT_COL - 1) * TILE

const FLOOR_Y = (ROWS - 2) * TILE

export const hqEntrance: Point = { x: HQ_DOOR_COL * TILE + 8, y: FLOOR_Y }

export const mainDoors = {
  officeEnd: { x: 2392, y: FLOOR_Y },
  servers: { x: 2456, y: FLOOR_Y },
}

const CAMERA_ZONES: Span[] = [
  { left: YARD.left * TILE, right: SERVER_HALL_COL * TILE },
  { left: SERVER_WALL_COL * TILE, right: UNDERGROUND_X },
  { left: UNDERGROUND_X, right: DATA_CENTER_WALL_COL * TILE },
  { left: DATA_CENTER_WALL_COL * TILE, right: MAIN_COLS * TILE },
  ...[RETURN_DUCT, QUENCH, DUCT, SERVICE, ATTIC, ROOF].map((room) => ({ left: room.left * TILE, right: (room.right + 1) * TILE })),
  { left: ARCHIVE_VIEW_COL * TILE, right: LOFT.left * TILE },
  { left: LOFT.left * TILE, right: COLS * TILE },
]

export function zoneAt(x: number): Span {
  return CAMERA_ZONES.find((zone) => x < zone.right) ?? { left: 0, right: COLS * TILE }
}

export const arena = { left: DATA_CENTER_WALL_COL, right: 308 }

export const BOSS_X = (arena.left + 14) * TILE

export const mainPlug: Point = atColumn(314)

export const socket: Point = { x: mainPlug.x + 4, y: mainPlug.y - 64 }

export const YARD_LEFT = YARD.left * TILE

export const YARD_END = (YARD.right + 1) * TILE

export const BACK_DOOR_X = YARD_LEFT + 36

export type Area = 'yard' | 'campus' | 'office' | 'servers' | 'forge' | 'peaks' | 'dataCenter' | 'archive' | 'quench' | 'duct' | 'service' | 'attic' | 'roof' | 'loft'

const areaStarts: [Area, number][] = [
  ['yard', 0], ['campus', YARD.right + 1], ['office', HQ_DOOR_COL + 1], ['servers', SERVER_HALL_COL], ['forge', SHAFT_COL - 1], ['peaks', CAVE_MOUTH_COL], ['dataCenter', DATA_CENTER_WALL_COL], ['duct', RETURN_DUCT.left], ['quench', QUENCH.left], ['duct', DUCT.left], ['service', SERVICE.left], ['attic', ATTIC.left], ['roof', ROOF.left], ['archive', ARCHIVE_VIEW_COL], ['loft', LOFT.left],
]

export function areaAt(x: number): Area {
  let found: Area = 'yard'
  for (const [area, col] of areaStarts) if (x >= col * TILE) found = area
  return found
}
