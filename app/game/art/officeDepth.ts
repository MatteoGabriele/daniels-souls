import { ROWS, TILE } from '../constants'
import { createCanvas } from './backdrop'
import { bakeRow, type RowArt } from './backRowArt'
import { BACK_ROWS, marginFor, parallaxShift, WALL_FACTOR } from './backRowLayout'
import { drawRowLife } from './backRowLife'
import { CEILING_Y } from './headquarters'
import { BACK_WALL, drawBackWall, drawRoomPlanes, OFFICE_LEFT, OFFICE_RIGHT } from './officeRoom'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

export interface OfficeDepth {
  room: HTMLCanvasElement
  wall: HTMLCanvasElement
  rows: RowArt[]
}

const FLOOR = (ROWS - 2) * TILE
const WALL_LEFT = OFFICE_LEFT - marginFor(WALL_FACTOR)
const WALL_RIGHT = OFFICE_RIGHT + marginFor(WALL_FACTOR)
const CULL = 24

export function bakeOfficeDepth(): OfficeDepth {
  const [room, roomCtx] = createCanvas(OFFICE_RIGHT - OFFICE_LEFT, FLOOR - CEILING_Y)

  roomCtx.translate(-OFFICE_LEFT, -CEILING_Y)
  drawRoomPlanes(roomCtx)

  const [wall, wallCtx] = createCanvas(WALL_RIGHT - WALL_LEFT, BACK_WALL.bottom - BACK_WALL.top)

  wallCtx.translate(-WALL_LEFT, -BACK_WALL.top)
  drawBackWall(wallCtx, WALL_LEFT, WALL_RIGHT)

  return { room, wall, rows: BACK_ROWS.map(bakeRow) }
}

export function drawOfficeDepth(ctx: Ctx, depth: OfficeDepth, viewX: number, clock: number): void {
  if (viewX + viewport.width < OFFICE_LEFT || viewX > OFFICE_RIGHT) {
    return
  }

  ctx.save()
  ctx.beginPath()
  ctx.rect(OFFICE_LEFT, CEILING_Y, OFFICE_RIGHT - OFFICE_LEFT, FLOOR - CEILING_Y)
  ctx.clip()
  ctx.drawImage(depth.room, OFFICE_LEFT, CEILING_Y)
  ctx.drawImage(depth.wall, WALL_LEFT + parallaxShift(WALL_FACTOR, viewX), BACK_WALL.top)

  for (let i = BACK_ROWS.length - 1; i >= 0; i--) {
    const row = BACK_ROWS[i]
    const art = depth.rows[i]

    if (!row || !art) {
      continue
    }

    const shift = parallaxShift(row.factor, viewX)

    ctx.translate(shift, 0)
    ctx.drawImage(art.dark, row.left, art.top)

    drawRowLife(ctx, row, art, clock, {
      from: viewX - shift - CULL,
      to: viewX - shift + viewport.width + CULL,
    })

    ctx.translate(-shift, 0)
  }

  ctx.restore()
}
