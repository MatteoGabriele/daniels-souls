import { COLS, ROWS, TILE, WORLD_HEIGHT } from './constants'

export type Tile = '.' | '#' | '=' | '^' | '~' | '*'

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

function platform(from: number, to: number, row: number): void {
  for (let col = from; col <= to; col++) setTile(col, row, '=')
}

function spilledKeycaps(from: number, to: number, groundHeight: number): void {
  for (let col = from; col <= to; col++) setTile(col, ROWS - groundHeight - 1, '^')
}

function water(from: number, to: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - 2; row < ROWS; row++) setTile(col, row, '~')
  }
}

function lava(from: number, to: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - 2; row < ROWS; row++) setTile(col, row, '*')
  }
}

ground(0, 0, 12)
ground(0, 35, 2)
lava(36, 41)
ground(38, 39, 3)
ground(42, 55, 2)
platform(48, 50, 8)
platform(52, 55, 6)
ground(59, 66, 3)
lava(67, 69)
ground(70, 76, 2)

ground(77, 99, 2)
platform(80, 87, 8)
spilledKeycaps(94, 96, 2)
ground(100, 102, 4)
ground(103, 117, 2)
platform(103, 105, 6)
water(118, 123)
ground(124, 126, 2)
water(127, 139)
ground(140, 146, 2)
spilledKeycaps(143, 144, 2)

ground(147, 151, 3)
ground(155, 160, 4)
ground(163, 176, 5)
platform(165, 168, 2)
spilledKeycaps(171, 172, 5)

ground(177, 227, 2)
ground(227, 227, 12)

export function tileAt(col: number, row: number): Tile {
  return grid[row]?.[col] ?? '.'
}

export function floorY(col: number): number {
  for (let row = 0; row < ROWS; row++) {
    const tile = tileAt(col, row)
    if (tile === '#' || tile === '=') return row * TILE
  }
  return WORLD_HEIGHT
}

const atColumn = (col: number): Point => ({ x: col * TILE + 8, y: floorY(col) })

export const terminals: Point[] = [19, 90, 175].map(atColumn)

export const startSpot: Point = atColumn(7)

export const agentSpawns: number[] = [28, 48, 62, 72, 85, 98, 108, 125, 149, 158, 169]

export const WATER_Y = (ROWS - 2) * TILE + 8

export const isWater = (col: number) => tileAt(col, ROWS - 1) === '~'

export const LAVA_Y = WATER_Y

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

export type FloatKind = 'raft' | 'duck' | 'noodle'
export type Rider = 'none' | 'coder' | 'laptop' | 'sleeper'

export interface FloatPath {
  kind: FloatKind
  rider: Rider
  center: number
  amplitude: number
  width: number
  speed: number
  phase: number
}

export const poolFloats: FloatPath[] = [
  { kind: 'raft', rider: 'none', center: 1936, amplitude: 16, width: 30, speed: 1.1, phase: 0 },
  { kind: 'duck', rider: 'coder', center: 2070, amplitude: 14, width: 28, speed: 1.3, phase: Math.PI },
  { kind: 'noodle', rider: 'laptop', center: 2134, amplitude: 10, width: 26, speed: 1.3, phase: 0 },
  { kind: 'duck', rider: 'sleeper', center: 2200, amplitude: 14, width: 34, speed: 1.3, phase: Math.PI },
]

export const soulCaches: SoulCache[] = [[54, 2], [104, 2], [125, 1], [165, 2], [166, 2], [167, 2], [168, 2]].map(
  ([col = 0, count = 1], id) => ({ id, col, count }),
)

export const signs: Sign[] = [
  [9, 'Walk with A / D or the arrows. Jump with Space.'],
  [21, 'Punch with J or X. Hit an agent right after its lunge.'],
  [34, 'Lava from the Forge. Jump across: a fall costs one heart.'],
  [54, 'Tap a direction twice to dash. A dash goes through attacks.'],
  [78, 'Land on a head to stomp it. Hold jump to bounce higher.'],
  [92, 'Spilled keycaps ahead. Jump over them: landing on them hurts.'],
  [115, 'Jump on the SHIP IT raft to cross. A fall costs one heart.'],
  [163, 'Something glitters up there. Too high, for now.'],
  [177, 'The data center. Behind the shutter, the servers hum.'],
].map(([col, text]) => ({ ...atColumn(Number(col)), text: String(text) }))

export function signNear(point: Point): Sign | undefined {
  return signs.find((sign) => Math.abs(point.x - sign.x) < 18 && Math.abs(point.y - sign.y) < 32)
}

export const arena = { left: 178, right: 206 }

export const mainPlug: Point = atColumn(216)

export const socket: Point = { x: mainPlug.x + 4, y: mainPlug.y - 64 }

export const YARD_END = 16 * TILE

export const BACK_DOOR_X = 36

export type Area = 'yard' | 'deck' | 'bar' | 'pool' | 'roof' | 'dataCenter'

const areaStarts: [Area, number][] = [['yard', 0], ['deck', 16], ['bar', 77], ['pool', 112], ['roof', 147], ['dataCenter', 177]]

export function areaAt(x: number): Area {
  let found: Area = 'yard'
  for (const [area, col] of areaStarts) if (x >= col * TILE) found = area
  return found
}
