import { drawHazard, drawPanels, drawRun, drawStreaks } from '#engine/materials'
import { seededRandom } from '#engine/math'
import { fillRect, mixColor, scaleColor } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { HQ_DOOR_COL, SERVER_HALL_COL } from '../level'
import { CEILING_Y } from './headquarters'

type Ctx = CanvasRenderingContext2D

export const OFFICE_LEFT = (HQ_DOOR_COL + 1) * TILE
export const OFFICE_RIGHT = SERVER_HALL_COL * TILE
export const BACK_WALL = { top: CEILING_Y + 9, bottom: 112 }

const FLOOR = (ROWS - 2) * TILE
const WIDTH = OFFICE_RIGHT - OFFICE_LEFT
const WINDOW = { top: BACK_WALL.top + 7, height: 38, width: 20, pitch: 34 }
const DADO = 12
const FLOOR_FAR = '#06070a'
const FLOOR_NEAR = '#14161d'

export const ceilingY = (depth: number) =>
  CEILING_Y + 2 + Math.round((BACK_WALL.top - CEILING_Y - 3) * depth)

export function drawRoomPlanes(ctx: Ctx): void {
  fillRect(ctx, '#08090d', OFFICE_LEFT, CEILING_Y, WIDTH, BACK_WALL.top - CEILING_Y)

  for (let depth = 0.15; depth < 1; depth += 0.15) {
    fillRect(ctx, '#0d0f14', OFFICE_LEFT, ceilingY(depth) + 1, WIDTH, 1)
  }

  drawFloorPlane(ctx)
}

export function drawBackWall(ctx: Ctx, left: number, right: number): void {
  const { top, bottom } = BACK_WALL
  const width = right - left

  drawPanels(
    ctx,
    { left, top, width, height: bottom - top },
    { color: '#0f121a', width: 34, height: 20, seed: 5 },
  )

  fillRect(ctx, '#17110f', left, bottom - DADO, width, DADO)
  fillRect(ctx, '#261b17', left, bottom - DADO, width, 1)
  drawStreaks(ctx, { left, top: top + 6, width, height: bottom - top - 8 }, 70, 90, 0.4)

  const random = seededRandom(23)
  let index = 0

  for (let x = left + 8; x + WINDOW.width <= right - 4; x += WINDOW.pitch) {
    if (index % 4 === 3) {
      drawBackPillar(ctx, x + 2)
    } else {
      drawWindow(ctx, x, random, index)
      drawWindowFrame(ctx, x)
    }

    index++
  }

  drawRun(ctx, { x: left, y: top + 1, length: width, size: 4, color: '#2c1a14' }, 62)
  fillRect(ctx, '#040507', left, bottom - 2, width, 2)
}

function drawBackPillar(ctx: Ctx, x: number): void {
  const { top, bottom } = BACK_WALL

  for (let dx = 0; dx < 14; dx++) {
    fillRect(ctx, scaleColor('#141821', 1.3 - dx * 0.05), x + dx, top, 1, bottom - top)
  }

  for (let y = top + 10; y < bottom - DADO; y += 15) {
    fillRect(ctx, '#0a0c12', x, y, 14, 1)
  }

  drawHazard(ctx, { left: x, top: bottom - 13, width: 14, height: 8 }, '#0a0c10', '#2c2414')
}

function drawWindowFrame(ctx: Ctx, x: number): void {
  const { top, height, width } = WINDOW

  fillRect(ctx, '#1a1f2a', x - 2, top - 2, width + 4, 1)
  fillRect(ctx, '#161a24', x - 2, top - 1, 1, height + 2)
  fillRect(ctx, '#06070b', x + width + 1, top - 1, 1, height + 2)
  fillRect(ctx, '#202634', x - 3, top + height + 1, width + 6, 1)
  fillRect(ctx, '#0a0c12', x - 2, top + height + 2, width + 4, 1)
}

function drawWindow(ctx: Ctx, x: number, random: () => number, index: number): void {
  const { top, height, width } = WINDOW

  fillRect(ctx, '#050609', x - 1, top - 1, width + 2, height + 2)
  fillRect(ctx, '#070b18', x, top, width, height)
  fillRect(ctx, '#0b1226', x, top + height - 14, width, 14)
  drawSkyline(ctx, x, top + height, width, random)

  if (index % 5 === 1) {
    drawBlinds(ctx, x, top, width, 10 + Math.floor(random() * 16))
  }

  if (index % 6 === 4) {
    drawCrack(ctx, x + 4 + Math.floor(random() * 10), top + 6)
  }

  fillRect(ctx, '#050609', x + width / 2, top, 1, height)
  fillRect(ctx, '#050609', x, top + 18, width, 1)
  fillRect(ctx, '#0e1426', x + 1, top + 1, 1, 8)
}

function drawSkyline(ctx: Ctx, x: number, base: number, width: number, random: () => number): void {
  for (let dx = 0; dx < width;) {
    const tower = 2 + Math.floor(random() * 4)
    const height = 6 + Math.floor(random() * 18)
    const shade = mixColor('#020305', '#06080e', random())

    fillRect(ctx, shade, x + dx, base - height, Math.min(tower, width - dx), height)

    if (random() > 0.75) {
      const windowColor = random() > 0.7 ? '#a8804a' : '#4a6a9a'

      fillRect(
        ctx,
        windowColor,
        x + dx + 1,
        base - height + 2 + Math.floor(random() * (height - 3)),
        1,
        1,
      )
    }

    if (height > 20 && random() > 0.5) {
      fillRect(ctx, '#a8202a', x + dx, base - height - 1, 1, 1)
    }

    dx += tower
  }
}

function drawBlinds(ctx: Ctx, x: number, top: number, width: number, drop: number): void {
  for (let y = top; y < top + drop; y += 2) {
    fillRect(ctx, '#11141c', x, y, width, 1)
  }

  fillRect(ctx, '#11141c', x + width - 3, top + drop, 3, 1)
}

function drawCrack(ctx: Ctx, x: number, y: number): void {
  for (const [dx, dy] of [
    [0, 0],
    [1, 1],
    [1, 2],
    [2, 3],
    [2, 4],
    [3, 5],
    [-1, 2],
    [-2, 3],
    [3, 6],
    [4, 7],
  ] as const) {
    fillRect(ctx, '#1e2638', x + dx, y + dy, 1, 1)
  }
}

function drawFloorPlane(ctx: Ctx): void {
  const depth = FLOOR - BACK_WALL.bottom

  for (let y = BACK_WALL.bottom; y < FLOOR; y++) {
    const near = (y - BACK_WALL.bottom) / depth

    fillRect(ctx, mixColor(FLOOR_FAR, FLOOR_NEAR, near * near), OFFICE_LEFT, y, WIDTH, 1)
  }

  for (let step = 1; BACK_WALL.bottom + step * step < FLOOR; step++) {
    fillRect(ctx, '#040507', OFFICE_LEFT, BACK_WALL.bottom + step * step, WIDTH, 1)
  }
}
