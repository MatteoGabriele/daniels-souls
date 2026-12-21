import { COLS, ROWS, TILE, WORLD_HEIGHT } from './constants'

export type Tile = '.' | '#' | '=' | '^' | '~'

export interface Point {
  x: number
  y: number
}

export interface Sign extends Point {
  text: string
}

export interface VoiceCache {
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

function brokenGlass(from: number, to: number, groundHeight: number): void {
  for (let col = from; col <= to; col++) setTile(col, ROWS - groundHeight - 1, '^')
}

function water(from: number, to: number): void {
  for (let col = from; col <= to; col++) {
    for (let row = ROWS - 2; row < ROWS; row++) setTile(col, row, '~')
  }
}

ground(0, 0, 12)
ground(0, 18, 2)
ground(22, 25, 2)
ground(26, 31, 1)
ground(32, 34, 2)
ground(35, 40, 3)
platform(42, 43, 7)
ground(45, 60, 2)

ground(61, 99, 2)
platform(64, 71, 8)
platform(78, 80, 7)
platform(83, 85, 6)
brokenGlass(90, 94, 2)
platform(91, 93, 8)
water(100, 109)
ground(110, 111, 2)
water(112, 121)
ground(122, 130, 2)

ground(131, 134, 3)
ground(135, 138, 4)
ground(139, 142, 5)
platform(144, 145, 6)
platform(147, 148, 5)
ground(149, 160, 5)
platform(152, 155, 2)

ground(161, 211, 2)
ground(211, 211, 12)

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

export const jukeboxes: Point[] = [3, 74, 159].map(atColumn)

export const skeletonSpawns: number[] = [15, 29, 38, 49, 56, 68, 79, 97, 126, 136, 140, 152, 157]

export const crackedWalls: number[] = [61]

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
  { kind: 'lilo', rider: 'sunbather', center: 1636, amplitude: 12, width: 30, speed: 1.1, phase: 0 },
  { kind: 'flamingo', rider: 'cocktail', center: 1716, amplitude: 14, width: 28, speed: 1.1, phase: Math.PI },
  { kind: 'lilo', rider: 'reader', center: 1826, amplitude: 10, width: 26, speed: 1.4, phase: 0.5 },
  { kind: 'lilo', rider: 'sleeper', center: 1900, amplitude: 16, width: 34, speed: 1.4, phase: 0.5 + Math.PI },
]

export const voiceCaches: VoiceCache[] = [[28, 1], [84, 2], [147, 1], [152, 2], [153, 2], [154, 2], [155, 2]].map(
  ([col = 0, count = 1], id) => ({ id, col, count }),
)

export const signs: Sign[] = [
  [6, 'A / D or arrows to walk. Space to jump.'],
  [12, 'J or X to punch. Shields block punches. Strike after a lunge, or stomp.'],
  [17, 'Mind the gap. Falling hurts.'],
  [36, 'K or Shift to dash. You can dash straight through an attack.'],
  [60, 'A cracked wall. Punch it down.'],
  [63, 'Land on a head to stomp it. Hold jump to bounce higher.'],
  [87, 'Broken glass. Jump it.'],
  [98, 'The pool. Ride the floats. Do not fall in.'],
  [150, 'Something glitters up there. Too high, for now.'],
  [158, 'Behind the shutter, something golden hums.'],
].map(([col, text]) => ({ ...atColumn(Number(col)), text: String(text) }))

export const arena = { left: 162, right: 190 }

export const exitDoor: Point = atColumn(200)

export type Area = 'deck' | 'bar' | 'pool' | 'roof'

export function areaAt(x: number): Area {
  if (x < 61 * TILE) return 'deck'
  if (x < 96 * TILE) return 'bar'
  if (x < 131 * TILE) return 'pool'
  return 'roof'
}
