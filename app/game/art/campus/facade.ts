import { seededRandom } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import {
  CUT_X,
  FLOOR,
  FORGE_BOARD,
  LOBBY,
  MAST,
  MIDDLE_FLOOR,
  ROOF_Y,
  TOP_FLOOR,
  WING,
} from './layout'

type Ctx = CanvasRenderingContext2D

const CONCRETE = { light: '#ffffff', body: '#d4d8e2', shade: '#9a9eac', dark: '#5c606e' }
const METAL = { body: '#4a5060', light: '#7a8294' }
const TIMBER = { body: '#a8703e', light: '#d09458' }
const LEAVES = ['#3e8a40', '#57a850', '#2e6a34']
const GLARE = 'rgba(190,215,255,.16)'

export function drawFacade(ctx: Ctx): void {
  drawRoofGarden(ctx)
  drawRoofMachines(ctx)
  drawTopFloor(ctx)
  drawMiddleFloor(ctx)
  drawLobbyFront(ctx)
  drawTerrace(ctx)
  drawBoard(ctx)
}

function drawSlab(ctx: Ctx, left: number, top: number, height: number): void {
  fillRect(ctx, CONCRETE.body, left, top, WING.right - left, height)
  fillRect(ctx, CONCRETE.light, left, top, WING.right - left, 1)
  fillRect(ctx, CONCRETE.dark, left, top + height - 1, WING.right - left, 1)
}

function drawMullions(
  ctx: Ctx,
  left: number,
  floor: { top: number; bottom: number },
  pitch: number,
): void {
  const height = floor.bottom - floor.top

  for (let x = left; x < WING.right; x += pitch) {
    fillRect(ctx, METAL.body, x, floor.top, 1, height)

    const glareLength = Math.min(height, pitch) - 4

    for (let i = 0; i < glareLength; i++) {
      fillRect(ctx, GLARE, x + pitch - 3 - Math.floor(i / 2), floor.top + 1 + i, 1, 1)
    }
  }
}

function drawFins(
  ctx: Ctx,
  from: number,
  to: number,
  floor: { top: number; bottom: number },
): void {
  for (let x = from; x < to; x += 4) {
    fillRect(ctx, TIMBER.body, x, floor.top, 2, floor.bottom - floor.top)
    fillRect(ctx, TIMBER.light, x, floor.top, 1, floor.bottom - floor.top)
  }
}

function drawTopFloor(ctx: Ctx): void {
  const left = WING.topLeft

  fillRect(ctx, CONCRETE.body, left, ROOF_Y, CUT_X - left, TOP_FLOOR.top - ROOF_Y)
  fillRect(ctx, CONCRETE.shade, left, TOP_FLOOR.top - 2, CUT_X - left, 2)
  fillRect(ctx, METAL.body, left - 8, ROOF_Y - 4, CUT_X - left + 8, 4)
  fillRect(ctx, METAL.light, left - 8, ROOF_Y - 4, CUT_X - left + 8, 1)
  fillRect(ctx, CONCRETE.body, left, TOP_FLOOR.top, 4, TOP_FLOOR.bottom - TOP_FLOOR.top)
  drawMullions(ctx, left + 4, TOP_FLOOR, 14)
  drawFins(ctx, 1556, CUT_X, TOP_FLOOR)
}

function drawMiddleFloor(ctx: Ctx): void {
  drawSlab(ctx, WING.left - 6, TOP_FLOOR.bottom, MIDDLE_FLOOR.top - TOP_FLOOR.bottom)

  fillRect(
    ctx,
    CONCRETE.body,
    WING.left,
    MIDDLE_FLOOR.top,
    3,
    MIDDLE_FLOOR.bottom - MIDDLE_FLOOR.top,
  )

  drawMullions(ctx, WING.left + 3, MIDDLE_FLOOR, 14)
  drawFins(ctx, 1381, 1414, MIDDLE_FLOOR)
}

function drawLobbyFront(ctx: Ctx): void {
  drawSlab(ctx, WING.left - 6, MIDDLE_FLOOR.bottom, LOBBY.top - MIDDLE_FLOOR.bottom)
  fillRect(ctx, CONCRETE.body, WING.left, LOBBY.top, 5, LOBBY.bottom - LOBBY.top)
  fillRect(ctx, CONCRETE.shade, WING.left + 4, LOBBY.top, 1, LOBBY.bottom - LOBBY.top)
  drawMullions(ctx, WING.left + 5, LOBBY, 26)
  fillRect(ctx, METAL.body, WING.left + 5, LOBBY.top + 14, CUT_X - WING.left - 5, 1)
  fillRect(ctx, CONCRETE.shade, WING.left, LOBBY.bottom, CUT_X - WING.left, FLOOR - LOBBY.bottom)
}

function drawTerrace(ctx: Ctx): void {
  const floor = TOP_FLOOR.bottom

  fillRect(ctx, METAL.light, WING.left - 5, floor - 9, WING.topLeft - WING.left + 5, 1)

  for (let x = WING.left - 5; x < WING.topLeft; x += 5) {
    fillRect(ctx, METAL.body, x, floor - 9, 1, 9)
  }

  fillRect(ctx, METAL.light, WING.left + 14, floor - 19, 1, 19)

  for (let row = 0; row < 4; row++) {
    const stripeColor = row % 2 ? '#d8d0c0' : '#c0402e'

    fillRect(ctx, stripeColor, WING.left + 12 - row * 2, floor - 21 + row, 5 + row * 4, 1)
  }

  fillRect(ctx, TIMBER.body, WING.left + 9, floor - 5, 11, 1)
  fillRect(ctx, CONCRETE.shade, WING.topLeft - 9, floor - 4, 7, 4)

  for (const [dx, height] of [
    [-9, 4],
    [-7, 7],
    [-5, 5],
    [-3, 6],
  ] as const) {
    fillRect(ctx, LEAVES[height % 3] ?? '#3e8a40', WING.topLeft + dx, floor - 4 - height, 2, height)
  }
}

function drawRoofGarden(ctx: Ctx): void {
  const random = seededRandom(4)

  for (let i = 0; i < 26; i++) {
    fillRect(
      ctx,
      LEAVES[i % LEAVES.length] ?? '#3e8a40',
      WING.topLeft - 4 + random() * 36,
      ROOF_Y - 7 - random() * 3,
      2,
      3,
    )
  }
}

function drawRoofMachines(ctx: Ctx): void {
  const floor = ROOF_Y - 4

  for (let x = 1452; x < 1524; x += 18) {
    for (let i = 0; i < 14; i++) {
      const panelColor = i % 5 ? '#2c4c8c' : '#8aa0c8'

      fillRect(ctx, panelColor, x + i, floor - 2 - Math.floor(i / 2), 1, 2)
    }

    fillRect(ctx, METAL.light, x + 12, floor - 6, 1, 6)
  }

  fillRect(ctx, CONCRETE.shade, 1534, floor - 10, 20, 10)
  fillRect(ctx, CONCRETE.body, 1534, floor - 10, 20, 1)

  const fans = [1539, 1549]

  for (const x of fans) {
    fillEllipse(ctx, x, floor - 5, 3, 3, METAL.body)
  }

  fillRect(ctx, METAL.light, MAST.x, MAST.top, 1, floor - MAST.top)

  for (const [y, half] of [
    [17, 3],
    [21, 4],
  ] as const) {
    fillRect(ctx, METAL.light, MAST.x - half, y, half * 2 + 1, 1)
  }
}

function drawBoard(ctx: Ctx): void {
  const { x, y, width, height } = FORGE_BOARD

  fillRect(ctx, '#0d1117', x, y, width, height)
  fillRect(ctx, '#30363d', x, y, width, 1)
}
