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

export const TRAPDOOR_COL = 126
export const SHAFT_COL = 132
export const HQ_DOOR_COL = 52
export const HQ_WALL_TOP_ROW = 3
export const HQ_DOOR_TOP_ROW = 8
export const CANOPY = { from: 49, to: 51, row: 7 }
export const SERVER_HALL_COL = 105
export const SERVER_WALL_COL = 104
export const DATA_CENTER_WALL_COL = 228
export const CLIFF_COL = 227
export const BAY_TOP_ROW = 7
export const CAVE_MOUTH_COL = 189
export const CAVE_END_COL = 177
export const HALL_WALL_COL = 130
export const TRAY_ROW = 4
export const DUCT_FLOOR_ROW = 6
export const JUNCTION_COL = 116
export const RETURN_DUCT = { left: MAIN_COLS, exit: 296, right: 314, floorRow: 8 }
export const QUENCH = { left: 315, right: 358 }
export const QUENCH_DOOR_COLS = { left: 318, right: 355 }
export const DUCT = { left: 359, exit: 373, right: 384, floorRow: 8 }
export const DUCT_GRATE = { x: (DUCT.left + 1) * TILE + 70, width: 35 }
export const SERVICE = { left: 385, right: 408 }
export const ATTIC = { left: 409, right: 433 }
export const ROOF = { left: 434, right: 461 }
const ARCHIVE_VIEW_COL = 462
export const ARCHIVE = { left: 464, right: COLS - 1 }
export const DEPOT = { left: 481, right: ARCHIVE.right }
export const DUCTS = [DUCT, RETURN_DUCT]
export const ROOFTOP_OPEN: boolean = false

ground(0, 0, 12)
ground(0, 51, 2)
platform(42, 43, 7)
platform(45, 47, 5)
tray(CANOPY.from, CANOPY.to, CANOPY.row)

wall(HQ_DOOR_COL, HQ_WALL_TOP_ROW, HQ_DOOR_TOP_ROW - 1)
wall(SERVER_WALL_COL, 3, ROWS - 1)
ground(52, 129, 2)
platform(58, 61, 8)
ground(88, 89, 4)
platform(90, 92, 6)
ground(114, 115, 3)
platform(JUNCTION_COL, JUNCTION_COL, 8)
tray(SERVER_HALL_COL, HALL_WALL_COL - 1, TRAY_ROW)
tray(HALL_WALL_COL - 1, HALL_WALL_COL - 1, DUCT_FLOOR_ROW)
hole(TRAPDOOR_COL)
ground(HALL_WALL_COL, SHAFT_COL - 1, 12)

ceiling(SHAFT_COL + 2, 154, 4)
ceiling(155, 175, 2)
ceiling(176, CAVE_MOUTH_COL - 1, 5)
ground(132, 143, 2)
lava(144, 149)
ground(146, 147, 3)
ground(150, 158, 2)
lava(159, 163)
ground(164, 165, 2)
lava(166, 173)
ground(174, 184, 2)
ground(185, 186, 3)
ground(187, 188, 4)

ground(CAVE_MOUTH_COL, 196, 4)
ground(199, 205, 3)
platform(201, 203, 4)
lava(206, 208)
ground(209, 227, 2)

ground(228, 278, 2)
wall(CLIFF_COL, 0, BAY_TOP_ROW - 1)
wall(DATA_CENTER_WALL_COL, 1, BAY_TOP_ROW - 1)
ground(278, 278, 12)

catwalk(69, 71, 7)
catwalk(73, 83, 5)

catwalk(155, 156, 8)
catwalk(157, 161, 6)
catwalk(164, 168, 6)
catwalk(171, 175, 6)

for (const room of [ARCHIVE, QUENCH, SERVICE, ATTIC]) {
  ground(room.left, room.right, 2)
  ceiling(room.left, room.right, 2)
  wall(room.left, 0, ROWS - 1)
  wall(room.right, 0, ROWS - 1)
}

catwalk(414, 417, 8)
catwalk(420, 424, 6)
ground(427, 432, 5)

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

ground(323, 325, 4)
catwalk(327, 332, 7)
catwalk(335, 343, 5)
ground(347, 349, 3)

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

export const terminals: Point[] = [19, 98, 135, 210].map(atColumn)

export const startSpot: Point = atColumn(7)

export const firstSoul: Point = atColumn(13)

const spawn = (model: AgentModel, col: number, row?: number): AgentSpawn => ({ model, col, row })

export const agentSpawns: AgentSpawn[] = [
  spawn('autocompleter', 40), spawn('autocompleter', 49),
  spawn('orchestrator', 65), spawn('orchestrator', 82), spawn('orchestrator', 93),
  spawn('scraper', 76, 4), spawn('spammer', 81, 5),
  spawn('spammer', 112), spawn('spammer', 119), spawn('spammer', 122),
  spawn('refactorer', 141), spawn('raw', 151), spawn('raw', 157),
  spawn('scraper', 159, 4), spawn('scraper', 170, 4), spawn('refactorer', 174, 6),
  spawn('refactorer', 180), spawn('raw', 183),
  spawn('orchestrator', 192), spawn('refactorer', 195), spawn('scraper', 199, 6), spawn('refactorer', 200), spawn('refactorer', 204),
  spawn('raw', 329), spawn('scraper', 333, 5), spawn('raw', 337), spawn('raw', 345),
  spawn('spammer', 422), spawn('scraper', 418, 4), spawn('refactorer', 428),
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
  { center: 2584, amplitude: 16, width: 30, speed: 1.1, phase: 0 },
  { center: 2692, amplitude: 12, width: 28, speed: 1.3, phase: Math.PI },
  { center: 2750, amplitude: 12, width: 28, speed: 1.3, phase: 0 },
]

const HIDDEN_SOULS: Omit<SoulCache, 'id'>[] = [
  { col: 46, count: 2 }, { col: 91, count: 2 }, { col: 164, row: 10, count: 1 }, { col: 201, count: 2 }, { col: 202, count: 2 }, { col: 203, count: 2 },
  { col: 83, row: 5, count: 2 }, { col: 166, row: 6, count: 2 }, { col: 175, row: 6, count: 2 },
  { col: 331, row: 7, count: 2 }, { col: 348, count: 1 },
]

export const soulCaches: SoulCache[] = HIDDEN_SOULS.map((cache, id) => ({ ...cache, id }))

export const groundMessages: GroundMessage[] = ([
  [26, 'Punch with J or X. The third hit in a row is the hardest.'],
  [56, 'Tap a direction twice to dash. A dash goes through attacks.'],
] satisfies [number, string][]).map(([col, text]) => ({ ...atColumn(col), text }))

export function groundMessageNear(point: Point): GroundMessage | undefined {
  return groundMessages.find((message) => Math.abs(point.x - message.x) < 15 && Math.abs(point.y - message.y) < 4)
}

export const trapdoor: Point = { x: TRAPDOOR_COL * TILE + 8, y: floorY(TRAPDOOR_COL - 1) }

export const vent: Point = { x: HALL_WALL_COL * TILE, y: TRAY_ROW * TILE }

export const catSpot: Point = { x: vent.x + 6, y: vent.y - 1 }

export const liftSpot: Point = atColumn(403)

export const ropeSpot: Point = { x: 1333, y: 5 * TILE }

export const atticHole: Point = atColumn(411)

export const atticDoor: Point = atColumn(431)

export const roofDoor: Point = atColumn(438)

export const archiveLift: Point = atColumn(DEPOT.left + 32)

export const denVent: Point = { x: (ARCHIVE.left + 1) * TILE, y: floorY(ARCHIVE.left + 1) }

export const pineappleSpot: Point = { x: denVent.x + 120, y: denVent.y }

export const boomboxSpot: Point = { x: denVent.x + 119, y: denVent.y - 38 }

export const cordSpot = { x: denVent.x + 2, y: 145, floor: denVent.y }

export const rackHatch = { x: 2069, y: floorY(HALL_WALL_COL - 1), width: 14, height: 16 }

export const grilleSpot: Point = { x: HALL_WALL_COL * TILE, y: DUCT_FLOOR_ROW * TILE }

export const serviceGrille: Point = { x: (SERVICE.left + 1) * TILE, y: floorY(SERVICE.left + 1) }

export const hatchLadder: Point = { x: trapdoor.x + 1, y: trapdoor.y }

export const shaftLadder: Point = { x: SHAFT_COL * TILE + 7, y: floorY(SHAFT_COL) }

export const UNDERGROUND_X = (SHAFT_COL - 1) * TILE

const FLOOR_Y = (ROWS - 2) * TILE

export const hqEntrance: Point = { x: HQ_DOOR_COL * TILE + 8, y: FLOOR_Y }

export const mainDoors = {
  officeEnd: { x: 1640, y: FLOOR_Y },
  servers: { x: 1704, y: FLOOR_Y },
}

const CAMERA_ZONES: Span[] = [
  { left: 0, right: SERVER_HALL_COL * TILE },
  { left: SERVER_WALL_COL * TILE, right: UNDERGROUND_X },
  { left: UNDERGROUND_X, right: DATA_CENTER_WALL_COL * TILE },
  { left: DATA_CENTER_WALL_COL * TILE, right: MAIN_COLS * TILE },
  ...[RETURN_DUCT, QUENCH, DUCT, SERVICE, ATTIC, ROOF].map((room) => ({ left: room.left * TILE, right: (room.right + 1) * TILE })),
  { left: ARCHIVE_VIEW_COL * TILE, right: COLS * TILE },
]

export function zoneAt(x: number): Span {
  return CAMERA_ZONES.find((zone) => x < zone.right) ?? { left: 0, right: COLS * TILE }
}

export const arena = { left: DATA_CENTER_WALL_COL, right: 261 }

export const BOSS_X = (arena.left + 14) * TILE

export const mainPlug: Point = atColumn(267)

export const socket: Point = { x: mainPlug.x + 4, y: mainPlug.y - 64 }

export const YARD_END = 16 * TILE

export const BACK_DOOR_X = 36

export type Area = 'yard' | 'campus' | 'office' | 'servers' | 'forge' | 'peaks' | 'dataCenter' | 'archive' | 'quench' | 'duct' | 'service' | 'attic' | 'roof'

const areaStarts: [Area, number][] = [
  ['yard', 0], ['campus', 16], ['office', HQ_DOOR_COL + 1], ['servers', SERVER_HALL_COL], ['forge', SHAFT_COL - 1], ['peaks', CAVE_MOUTH_COL], ['dataCenter', DATA_CENTER_WALL_COL], ['duct', RETURN_DUCT.left], ['quench', QUENCH.left], ['duct', DUCT.left], ['service', SERVICE.left], ['attic', ATTIC.left], ['roof', ROOF.left], ['archive', ARCHIVE_VIEW_COL],
]

export function areaAt(x: number): Area {
  let found: Area = 'yard'
  for (const [area, col] of areaStarts) if (x >= col * TILE) found = area
  return found
}
