import { ROWS, TILE } from '../constants'
import { ARCHIVE, ATTIC, BAY_TOP_ROW, CAVE_MOUTH_COL, DATA_CENTER_WALL_COL, floorY, HALL_WALL_COL, LOFT, QUENCH, SERVER_WALL_COL, SERVICE, WATCH_ROOM } from '../level'
import { fillRect } from '../pixel'
import { drawCutWall } from './campus/entrance'
import { CEILING_Y } from './headquarters'
import { mouthEdge } from './underforge'
import { RISER } from './watchRoom/layout'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const ROOM_TOP = 2 * TILE
const CUT = { ink: '#050609', rim: 'rgba(200,210,235,.2)' }
const INK = 3
const DATA_CENTER_TOP = 20
const ROOF_BOTTOM = 5 * TILE
const CLIFF_SLOPE = 0.6
const CABLE_GAP = { top: 86, bottom: 93 }

export function drawSections(ctx: Ctx): void {
  for (const room of [ARCHIVE, QUENCH, ATTIC, LOFT]) drawRoomCut(ctx, (room.left + 1) * TILE, room.right * TILE)
  drawRoomCut(ctx, (SERVICE.left + 1) * TILE, (SERVICE.right + 1) * TILE)
  drawWatchRoomCut(ctx)
  drawCutWall(ctx)
  drawRoomWall(ctx, SERVER_WALL_COL, CEILING_Y, FLOOR)
  drawRoomWall(ctx, DATA_CENTER_WALL_COL, DATA_CENTER_TOP, BAY_TOP_ROW * TILE)
  drawWallCut(ctx, HALL_WALL_COL * TILE, CEILING_Y, 1)
  drawMouthCut(ctx)
}

function drawRoomWall(ctx: Ctx, col: number, top: number, bottom: number): void {
  const left = col * TILE
  fillRect(ctx, CUT.ink, left, top, TILE, bottom - top)
  for (const x of [left, left + TILE - 1]) fillRect(ctx, CUT.rim, x, top, 1, bottom - top)
}

function drawWatchRoomCut(ctx: Ctx): void {
  const top = WATCH_ROOM.ceiling * TILE
  const left = (WATCH_ROOM.left + 1) * TILE
  const right = WATCH_ROOM.right * TILE
  for (const [from, to] of [[left - INK, RISER.left], [RISER.right, right + INK]] as const) fillRect(ctx, CUT.ink, from, top - INK, to - from, INK)
  drawWallCut(ctx, left, top, -1)
  drawWallCut(ctx, right, top, 1)
}

function drawWallCut(ctx: Ctx, x: number, top: number, side: 1 | -1): void {
  fillRect(ctx, CUT.ink, side === 1 ? x : x - INK, top, INK, FLOOR - top)
  fillRect(ctx, CUT.rim, side === 1 ? x + INK : x - INK - 1, top, 1, FLOOR - top)
}

function drawRoomCut(ctx: Ctx, left: number, right: number): void {
  fillRect(ctx, CUT.ink, left - INK, ROOM_TOP - INK, right - left + INK * 2, INK)
  fillRect(ctx, CUT.rim, left - INK, ROOM_TOP - INK - 1, right - left + INK * 2, 1)
  drawWallCut(ctx, left, ROOM_TOP, -1)
  drawWallCut(ctx, right, ROOM_TOP, 1)
}

function drawMouthCut(ctx: Ctx): void {
  const cliff = CAVE_MOUTH_COL * TILE
  for (let y = 0; y < floorY(CAVE_MOUTH_COL); y++) {
    const edge = mouthEdge(y) - Math.round(Math.max(0, ROOF_BOTTOM - y) * CLIFF_SLOPE)
    if (y < ROOF_BOTTOM) ctx.clearRect(edge, y, cliff - edge, 1)
    if (y < CABLE_GAP.top || y >= CABLE_GAP.bottom) fillRect(ctx, CUT.ink, edge - INK, y, INK, 1)
  }
}
