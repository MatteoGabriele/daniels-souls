import type { AgentModel } from './agentModels'
import { COLS, ROWS, TILE, WORLD_HEIGHT } from './constants'

export type Tile = '.' | '#' | '=' | '-' | '*'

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
  count: number
}

export interface AgentSpawn {
  col: number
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

function lava(from: number, to: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - 2; row < ROWS; row++) setTile(col, row, '*')
  }
}

export const TRAPDOOR_COL = 114
export const SHAFT_COL = 120
export const HQ_DOOR_COL = 40
export const SERVER_HALL_COL = 93
export const CAVE_MOUTH_COL = 177
export const HALL_WALL_COL = 118
export const TRAY_ROW = 4
export const JUNCTION_COL = 104

ground(0, 0, 12)
ground(0, 39, 2)
platform(30, 31, 7)
platform(33, 35, 5)
ground(36, 38, 3)

wall(HQ_DOOR_COL, 2, 6)
ground(40, 117, 2)
platform(46, 49, 8)
ground(76, 77, 4)
platform(78, 80, 6)
ground(102, 103, 3)
platform(JUNCTION_COL, JUNCTION_COL, 8)
tray(SERVER_HALL_COL, HALL_WALL_COL - 1, TRAY_ROW)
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
ground(254, 254, 12)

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

const atColumn = (col: number): Point => ({ x: col * TILE + 8, y: floorY(col) })

export const terminals: Point[] = [19, 89, 123, 201].map(atColumn)

export const startSpot: Point = atColumn(7)

export const firstSoul: Point = atColumn(13)

export const agentSpawns: AgentSpawn[] = [
  [28, 'autocompleter'], [37, 'autocompleter'],
  [53, 'orchestrator'], [70, 'orchestrator'], [84, 'orchestrator'],
  [98, 'spammer'], [107, 'spammer'], [110, 'spammer'],
  [129, 'refactorer'], [139, 'refactorer'], [144, 'refactorer'],
  [165, 'refactorer'], [167, 'refactorer'], [170, 'refactorer'],
  [180, 'orchestrator'], [183, 'refactorer'], [192, 'refactorer'], [197, 'refactorer'],
].map(([col, model]) => ({ col: Number(col), model: model as AgentModel }))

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

export const soulCaches: SoulCache[] = [[34, 2], [79, 2], [152, 1], [189, 2], [190, 2], [191, 2]].map(
  ([col = 0, count = 1], id) => ({ id, col, count }),
)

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

export const matteoDesk: Point = { x: 1300, y: floorY(81) }

export const hatchLadder: Point = { x: trapdoor.x + 1, y: trapdoor.y }

export const shaftLadder: Point = { x: SHAFT_COL * TILE + 7, y: floorY(SHAFT_COL) }

export const UNDERGROUND_X = (SHAFT_COL - 1) * TILE

export const arena = { left: 205, right: 233 }

export const BOSS_X = (arena.left + 18) * TILE

export const mainPlug: Point = atColumn(243)

export const socket: Point = { x: mainPlug.x + 4, y: mainPlug.y - 64 }

export const YARD_END = 16 * TILE

export const BACK_DOOR_X = 36

export type Area = 'yard' | 'campus' | 'office' | 'servers' | 'forge' | 'peaks' | 'dataCenter'

const areaStarts: [Area, number][] = [
  ['yard', 0], ['campus', 16], ['office', HQ_DOOR_COL + 1], ['servers', SERVER_HALL_COL], ['forge', SHAFT_COL - 1], ['peaks', CAVE_MOUTH_COL], ['dataCenter', 204],
]

export function areaAt(x: number): Area {
  let found: Area = 'yard'
  for (const [area, col] of areaStarts) if (x >= col * TILE) found = area
  return found
}
