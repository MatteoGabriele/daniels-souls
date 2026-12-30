import { createTilePhysics, type TileKind } from '#engine/physics'
import { COLS, GRAVITY, MAX_FALL_SPEED, ROWS, TILE } from './constants'
import { tileAt, type Tile } from './level'

const TILE_KINDS: Record<Tile, TileKind> = {
  '#': 'solid',
  '=': 'platform',
  '-': 'platform',
  '~': 'platform',
  '.': 'empty',
  '*': 'empty',
}

export const DROP_NUDGE = 1

export const {
  isSolid,
  isPlatform,
  isFloor,
  isOnPlatform,
  hasFloorBelow,
  hasFloorAhead,
  stepBody,
} = createTilePhysics({
  columns: COLS,
  rows: ROWS,
  tileSize: TILE,
  gravity: GRAVITY,
  maxFallSpeed: MAX_FALL_SPEED,
  kindAt: (col, row) => TILE_KINDS[tileAt(col, row)],
})
