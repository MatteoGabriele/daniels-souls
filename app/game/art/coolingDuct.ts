import { fillRect } from '#engine/pixel'
import { TILE } from '../constants'
import { grilleSpot, TRAY_ROW } from '../level'
import { VENT_SIZE } from '../vent'
import { CEILING_Y } from './headquarters'

type Ctx = CanvasRenderingContext2D

const METAL = {
  body: '#8694a4',
  shine: '#dce8f4',
  shade: '#465060',
  seam: '#2a3038',
  hole: '#030406',
}

const WIDTH = 12
const DROP_X = 3016
const MOUTH_X = 3035
const TOP = grilleSpot.y - VENT_SIZE.height - 1
const FLOOR_Y = grilleSpot.y
const BOTTOM = FLOOR_Y + 4
const SEAMS = [CEILING_Y + 10, TOP - 3]
const TORN_BACK = [6, 5, 5, 3, 4, 2, 2, 1, 1, 0, 1, 0, 1, 1, 2, 2, 4, 3]
const HANGER_X = 3041

export function drawCoolingDuct(ctx: Ctx): void {
  drawDrop(ctx)
  drawElbow(ctx)
  drawMouth(ctx)
  drawWallFlange(ctx)
  drawHanger(ctx)
  drawTornFloor(ctx)
}

function drawDrop(ctx: Ctx): void {
  fillRect(ctx, METAL.body, DROP_X, CEILING_Y, WIDTH, TOP - CEILING_Y)
  fillRect(ctx, METAL.shine, DROP_X + 2, CEILING_Y, 2, TOP - CEILING_Y)
  fillRect(ctx, METAL.shade, DROP_X + WIDTH - 3, CEILING_Y, 3, TOP - CEILING_Y)

  for (const y of SEAMS) {
    fillRect(ctx, METAL.shine, DROP_X - 1, y, WIDTH + 2, 1)
    fillRect(ctx, METAL.seam, DROP_X - 1, y + 1, WIDTH + 2, 1)
  }
}

function drawElbow(ctx: Ctx): void {
  for (let y = TOP; y < BOTTOM; y++) {
    const cut = Math.max(0, y - (BOTTOM - 6))

    const rowColor = y >= BOTTOM - 3 ? METAL.shade : METAL.body

    fillRect(ctx, rowColor, DROP_X + cut, y, MOUTH_X - DROP_X - cut, 1)
  }

  fillRect(ctx, METAL.shine, DROP_X + 2, TOP, 2, 7)
  fillRect(ctx, METAL.shine, DROP_X + WIDTH, TOP, MOUTH_X - DROP_X - WIDTH, 1)
}

function drawMouth(ctx: Ctx): void {
  fillRect(ctx, METAL.shine, MOUTH_X - 1, TOP - 1, 3, BOTTOM - TOP + 1)
  fillRect(ctx, METAL.hole, MOUTH_X, TOP + 1, 2, BOTTOM - TOP - 3)
}

function drawWallFlange(ctx: Ctx): void {
  fillRect(ctx, METAL.shine, grilleSpot.x - 2, TOP - 1, 2, BOTTOM - TOP + 1)
  fillRect(ctx, METAL.shade, grilleSpot.x - 1, TOP, 1, BOTTOM - TOP)
}

function drawTornFloor(ctx: Ctx): void {
  const left = MOUTH_X + 2

  TORN_BACK.forEach((height, i) =>
    fillRect(ctx, METAL.shade, left + i, FLOOR_Y - height, 1, height),
  )

  fillRect(ctx, METAL.shine, left, FLOOR_Y, grilleSpot.x - left, 1)
  fillRect(ctx, METAL.body, left, FLOOR_Y + 1, grilleSpot.x - left, 2)
  fillRect(ctx, METAL.shade, left, FLOOR_Y + 3, grilleSpot.x - left, 1)
}

function drawHanger(ctx: Ctx): void {
  const top = TRAY_ROW * TILE + 3

  fillRect(ctx, METAL.shade, HANGER_X, top, 1, FLOOR_Y - top)
}
