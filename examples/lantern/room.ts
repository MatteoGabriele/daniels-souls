import { createTilePhysics, type TileKind } from '#engine/physics'

export const TILE = 16
export const PIXELS_PER_METER = 11

const ROWS = [
  '################################',
  '#..............................#',
  '#..............................#',
  '#..............................#',
  '#..............................#',
  '#..............................#',
  '#...........======.............#',
  '#..............................#',
  '#.....====............====.....#',
  '#..............................#',
  '################################',
]

const KINDS: Readonly<Record<string, TileKind>> = { '#': 'solid', '=': 'platform' }

export const ROOM = { columns: 32, rows: ROWS.length, width: 32 * TILE, height: ROWS.length * TILE }
export const FLOOR = 10 * TILE

export const kindAt = (col: number, row: number): TileKind =>
  KINDS[ROWS[row]?.charAt(col) ?? ''] ?? 'empty'

export const isNeverBlocked = (): boolean => false

export const physics = createTilePhysics({
  columns: ROOM.columns,
  rows: ROOM.rows,
  tileSize: TILE,
  gravity: 980,
  maxFallSpeed: 430,
  kindAt,
})
