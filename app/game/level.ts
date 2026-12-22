import { COLS, ROWS, TILE, WORLD_HEIGHT } from './constants'

export type Tile = '.' | '#' | '=' | '^' | '~'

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

export const glassStrips: { from: number; to: number }[] = []

function brokenGlass(from: number, to: number, groundHeight: number): void {
  glassStrips.push({ from, to })
  for (let col = from; col <= to; col++) setTile(col, ROWS - groundHeight - 1, '^')
}

function water(from: number, to: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - 2; row < ROWS; row++) setTile(col, row, '~')
  }
}

ground(0, 0, 12)
ground(0, 34, 2)
ground(38, 41, 2)
ground(42, 47, 1)
ground(48, 50, 2)
ground(51, 56, 3)
platform(58, 59, 7)
ground(61, 76, 2)

ground(77, 115, 2)
platform(80, 87, 8)
platform(94, 96, 7)
platform(99, 101, 6)
brokenGlass(107, 109, 2)
water(116, 125)
ground(126, 127, 2)
water(128, 137)
ground(138, 146, 2)
brokenGlass(142, 143, 2)

ground(147, 150, 3)
ground(151, 154, 4)
ground(155, 158, 5)
platform(160, 161, 6)
platform(163, 164, 5)
ground(165, 176, 5)
platform(168, 171, 2)
brokenGlass(173, 174, 5)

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

export const jukeboxes: Point[] = [19, 90, 175].map(atColumn)

export const graveSpot: Point = atColumn(6)

export const skeletonSpawns: number[] = [28, 43, 56, 65, 72, 84, 95, 98, 145, 148, 152, 156, 168]

export const WATER_Y = (ROWS - 2) * TILE + 8

export const isWater = (col: number) => tileAt(col, ROWS - 1) === '~'

export type FloatKind = 'lilo' | 'flamingo'
export type Rider = 'sunbather' | 'cocktail' | 'reader' | 'sleeper'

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
  { kind: 'lilo', rider: 'sunbather', center: 1892, amplitude: 12, width: 30, speed: 1.1, phase: 0 },
  { kind: 'flamingo', rider: 'cocktail', center: 1972, amplitude: 14, width: 28, speed: 1.1, phase: Math.PI },
  { kind: 'lilo', rider: 'reader', center: 2082, amplitude: 10, width: 26, speed: 1.4, phase: 0.5 },
  { kind: 'lilo', rider: 'sleeper', center: 2156, amplitude: 16, width: 34, speed: 1.4, phase: 0.5 + Math.PI },
]

export const soulCaches: SoulCache[] = [[44, 1], [100, 2], [163, 1], [168, 2], [169, 2], [170, 2], [171, 2]].map(
  ([col = 0, count = 1], id) => ({ id, col, count }),
)

export const signs: Sign[] = [
  [9, 'Walk with A / D or the arrows. Jump with Space.'],
  [21, 'Punch with J or X. Hit a skeleton right after its lunge.'],
  [34, 'Mind the gap. A fall costs one heart.'],
  [50, 'Tap a direction twice to dash. A dash goes through attacks.'],
  [78, 'Land on a head to stomp it. Hold jump to bounce higher.'],
  [104, 'Broken glass ahead. Jump over it: landing on it hurts.'],
  [114, 'The pool. Jump across on the floats. A fall costs one heart.'],
  [165, 'Something glitters up there. Too high, for now.'],
  [177, 'Behind the shutter, something golden hums.'],
].map(([col, text]) => ({ ...atColumn(Number(col)), text: String(text) }))

export function signNear(point: Point): Sign | undefined {
  return signs.find((sign) => Math.abs(point.x - sign.x) < 18 && Math.abs(point.y - sign.y) < 32)
}

export const arena = { left: 178, right: 206 }

export const exitDoor: Point = atColumn(216)

export const YARD_END = 16 * TILE

export type Area = 'yard' | 'deck' | 'bar' | 'pool' | 'roof' | 'poolDeck'

const areaStarts: [Area, number][] = [['yard', 0], ['deck', 16], ['bar', 77], ['pool', 112], ['roof', 147], ['poolDeck', 177]]

export function areaAt(x: number): Area {
  let found: Area = 'yard'
  for (const [area, col] of areaStarts) if (x >= col * TILE) found = area
  return found
}
