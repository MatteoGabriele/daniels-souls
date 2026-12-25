import type { AgentModel } from './agentModels'
import { COLS, MAIN_COLS, ROWS, TILE, WORLD_HEIGHT } from './constants'

export type Tile = '.' | '#' | '=' | '-' | '~' | '*'

export interface Point {
  x: number
  y: number
}

export interface Sign extends Point {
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

export const TRAPDOOR_COL = 114
export const SHAFT_COL = 120
export const HQ_DOOR_COL = 40
export const SERVER_HALL_COL = 93
export const SERVER_WALL_COL = 92
export const DATA_CENTER_WALL_COL = 204
const CAMPUS_END_COL = 39
export const CLIFF_COL = 203
export const CAVE_MOUTH_COL = 177
export const HALL_WALL_COL = 118
export const TRAY_ROW = 4
export const DUCT_FLOOR_ROW = 6
export const JUNCTION_COL = 104
export const ARCHIVE = { left: MAIN_COLS, right: 290 }
export const QUENCH = { left: 291, right: 334 }
export const QUENCH_DOOR_COLS = { left: 294, right: 331 }
export const DUCT = { left: 335, exit: 349, right: 360, floorRow: 8 }
export const DUCT_GRATE = { x: (DUCT.left + 1) * TILE + 70, width: 35 }
export const SERVICE = { left: 361, right: 384 }
export const ATTIC = { left: 385, right: 409 }
export const ROOF = { left: 410, right: COLS - 1 }
export const ROOFTOP_OPEN: boolean = false

ground(0, 0, 12)
ground(0, 39, 2)
platform(30, 31, 7)
platform(33, 35, 5)

for (const col of [HQ_DOOR_COL, SERVER_WALL_COL]) wall(col, 3, ROWS - 1)
wall(CAMPUS_END_COL, 2, ROWS - 1)
ground(40, 117, 2)
platform(46, 49, 8)
ground(76, 77, 4)
platform(78, 80, 6)
ground(102, 103, 3)
platform(JUNCTION_COL, JUNCTION_COL, 8)
tray(SERVER_HALL_COL, HALL_WALL_COL - 1, TRAY_ROW)
tray(HALL_WALL_COL - 1, HALL_WALL_COL - 1, DUCT_FLOOR_ROW)
hole(TRAPDOOR_COL)
ground(HALL_WALL_COL, SHAFT_COL - 1, 12)

ceiling(SHAFT_COL + 2, 142, 4)
ceiling(143, 163, 2)
ceiling(164, CAVE_MOUTH_COL - 1, 5)
ground(120, 131, 2)
lava(132, 137)
ground(134, 135, 3)
ground(138, 146, 2)
lava(147, 151)
ground(152, 153, 2)
lava(154, 161)
ground(162, 172, 2)
ground(173, 174, 3)
ground(175, 176, 4)

ground(CAVE_MOUTH_COL, 184, 4)
ground(187, 193, 3)
platform(189, 191, 4)
lava(194, 196)
ground(197, 203, 2)

ground(204, 254, 2)
wall(CLIFF_COL, 0, ROWS - 1)
wall(DATA_CENTER_WALL_COL, 1, ROWS - 1)
ground(254, 254, 12)

catwalk(57, 59, 7)
catwalk(61, 71, 5)

catwalk(143, 144, 8)
catwalk(145, 149, 6)
catwalk(152, 156, 6)
catwalk(159, 163, 6)

for (const room of [ARCHIVE, QUENCH, SERVICE, ATTIC]) {
  ground(room.left, room.right, 2)
  ceiling(room.left, room.right, 2)
  wall(room.left, 0, ROWS - 1)
  wall(room.right, 0, ROWS - 1)
}

catwalk(390, 393, 8)
catwalk(396, 400, 6)
ground(403, 408, 5)

ground(ROOF.left, ROOF.right, 2)
for (const col of [ROOF.left, ROOF.right]) wall(col, 9, ROWS - 1)

ceiling(DUCT.left, DUCT.right, ROWS)
for (let col = DUCT.left + 1; col < DUCT.exit; col++) setTile(col, DUCT.floorRow - 1, '.')

catwalk(262, 266, 7)
catwalk(268, 273, 4)
catwalk(275, 278, 7)
ground(281, 282, 4)
catwalk(284, 288, 5)

ground(299, 301, 4)
catwalk(303, 308, 7)
catwalk(311, 319, 5)
ground(323, 325, 3)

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

export const terminals: Point[] = [19, 86, 123, 198].map(atColumn)

export const startSpot: Point = atColumn(7)

export const firstSoul: Point = atColumn(13)

const spawn = (model: AgentModel, col: number, row?: number): AgentSpawn => ({ model, col, row })

export const agentSpawns: AgentSpawn[] = [
  spawn('autocompleter', 28), spawn('autocompleter', 37),
  spawn('orchestrator', 53), spawn('orchestrator', 70), spawn('orchestrator', 81),
  spawn('scraper', 64, 4), spawn('spammer', 69, 5),
  spawn('spammer', 100), spawn('spammer', 107), spawn('spammer', 110),
  spawn('refactorer', 129), spawn('raw', 139), spawn('raw', 145),
  spawn('scraper', 147, 4), spawn('scraper', 158, 4), spawn('refactorer', 162, 6),
  spawn('refactorer', 168), spawn('raw', 171),
  spawn('orchestrator', 180), spawn('refactorer', 183), spawn('scraper', 187, 6), spawn('refactorer', 188), spawn('refactorer', 192),
  spawn('raw', 305), spawn('scraper', 309, 5), spawn('raw', 313), spawn('raw', 321),
  spawn('autocompleter', 371), spawn('spammer', 375),
  spawn('spammer', 398), spawn('scraper', 394, 4), spawn('refactorer', 404),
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
  { center: 2392, amplitude: 16, width: 30, speed: 1.1, phase: 0 },
  { center: 2500, amplitude: 12, width: 28, speed: 1.3, phase: Math.PI },
  { center: 2558, amplitude: 12, width: 28, speed: 1.3, phase: 0 },
]

const HIDDEN_SOULS: Omit<SoulCache, 'id'>[] = [
  { col: 34, count: 2 }, { col: 79, count: 2 }, { col: 152, row: 10, count: 1 }, { col: 189, count: 2 }, { col: 190, count: 2 }, { col: 191, count: 2 },
  { col: 71, row: 5, count: 2 }, { col: 154, row: 6, count: 2 }, { col: 163, row: 6, count: 2 },
  { col: 307, row: 7, count: 2 }, { col: 324, count: 1 },
]

export const soulCaches: SoulCache[] = HIDDEN_SOULS.map((cache, id) => ({ ...cache, id }))

export const signs: Sign[] = ([
  [9, 'Walk with A / D or the arrows. Jump with Space.'],
  [21, 'Punch with J or X. Hit an agent right after its lunge.'],
  [44, 'Tap a direction twice to dash. A dash goes through attacks.'],
] satisfies [number, string][]).map(([col, text]) => ({ ...atColumn(col), text }))

export function signNear(point: Point): Sign | undefined {
  return signs.find((sign) => Math.abs(point.x - sign.x) < 18 && Math.abs(point.y - sign.y) < 32)
}

export const trapdoor: Point = { x: TRAPDOOR_COL * TILE + 8, y: floorY(TRAPDOOR_COL - 1) }

export const vent: Point = { x: HALL_WALL_COL * TILE, y: TRAY_ROW * TILE }

export const catSpot: Point = { x: vent.x + 6, y: vent.y - 1 }

export const liftSpot: Point = atColumn(379)

export const ropeSpot: Point = { x: 1141, y: 5 * TILE }

export const atticHole: Point = atColumn(387)

export const atticDoor: Point = atColumn(407)

export const roofDoor: Point = atColumn(414)

export const quenchLift: Point = atColumn(327)

export const grilleSpot: Point = { x: HALL_WALL_COL * TILE, y: DUCT_FLOOR_ROW * TILE }

export const serviceGrille: Point = { x: (SERVICE.left + 1) * TILE, y: floorY(SERVICE.left + 1) }

export const hatchLadder: Point = { x: trapdoor.x + 1, y: trapdoor.y }

export const shaftLadder: Point = { x: SHAFT_COL * TILE + 7, y: floorY(SHAFT_COL) }

export const UNDERGROUND_X = (SHAFT_COL - 1) * TILE

const FLOOR_Y = (ROWS - 2) * TILE

export const mainDoors = {
  campus: { x: 552, y: FLOOR_Y },
  officeStart: { x: 680, y: FLOOR_Y },
  officeEnd: { x: 1448, y: FLOOR_Y },
  servers: { x: 1512, y: FLOOR_Y },
  peaks: { x: 3224, y: FLOOR_Y },
  dataCenter: { x: 3304, y: FLOOR_Y },
}

const CAMERA_ZONES: Span[] = [
  { left: 0, right: HQ_DOOR_COL * TILE },
  { left: HQ_DOOR_COL * TILE, right: SERVER_HALL_COL * TILE },
  { left: SERVER_WALL_COL * TILE, right: UNDERGROUND_X },
  { left: UNDERGROUND_X, right: DATA_CENTER_WALL_COL * TILE },
  { left: DATA_CENTER_WALL_COL * TILE, right: MAIN_COLS * TILE },
  ...[ARCHIVE, QUENCH, DUCT, SERVICE, ATTIC, ROOF].map((room) => ({ left: room.left * TILE, right: (room.right + 1) * TILE })),
]

export function zoneAt(x: number): Span {
  return CAMERA_ZONES.find((zone) => x < zone.right) ?? { left: 0, right: COLS * TILE }
}

export const arena = { left: 211, right: 237 }

export const BOSS_X = (arena.left + 18) * TILE

export const mainPlug: Point = atColumn(243)

export const socket: Point = { x: mainPlug.x + 4, y: mainPlug.y - 64 }

export const YARD_END = 16 * TILE

export const BACK_DOOR_X = 36

export type Area = 'yard' | 'campus' | 'office' | 'servers' | 'forge' | 'peaks' | 'dataCenter' | 'archive' | 'quench' | 'duct' | 'service' | 'attic' | 'roof'

const areaStarts: [Area, number][] = [
  ['yard', 0], ['campus', 16], ['office', HQ_DOOR_COL + 1], ['servers', SERVER_HALL_COL], ['forge', SHAFT_COL - 1], ['peaks', CAVE_MOUTH_COL], ['dataCenter', 204], ['archive', ARCHIVE.left], ['quench', QUENCH.left], ['duct', DUCT.left], ['service', SERVICE.left], ['attic', ATTIC.left], ['roof', ROOF.left],
]

export function areaAt(x: number): Area {
  let found: Area = 'yard'
  for (const [area, col] of areaStarts) if (x >= col * TILE) found = area
  return found
}
