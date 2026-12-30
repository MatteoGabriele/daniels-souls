import { drawPanels } from '#engine/materials'
import { drawText, fillRect, scaleColor } from '#engine/pixel'
import { MAIN_COLS, ROWS, TILE } from '../constants'
import { arena, DATA_CENTER_WALL_COL, socket } from '../level'
import { HALL } from './dataHall/view'
import { FOG_CENTER } from './fog'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const LEFT = DATA_CENTER_WALL_COL * TILE
const RIGHT = MAIN_COLS * TILE
const CEILING = 20
const TRAY_Y = 30
const PANE = 92
const COLUMN = 8
const WALL = { body: '#141820', base: '#0e1118' }
const METAL = { cap: '#3a3e4a', light: '#6a7080', dark: '#24262e' }

export const DC_CENTER = Math.round((arena.left + arena.right + 1) * TILE * 0.5)
export const DISPLAY = { x: DC_CENTER - 36, y: 46, width: 72, height: 24 }
export const SOCKET = socket
export const LIGHT_STRIPS: number[] = []

for (let x = LEFT + 30; x < RIGHT - 20; x += 56) {
  LIGHT_STRIPS.push(x)
}

export function drawDataCenter(ctx: Ctx): void {
  drawShell(ctx)
  drawCableTray(ctx)
  drawGlassWall(ctx)
  drawChiller(ctx)
  drawDisplayFrame(ctx)
  drawPowerRoom(ctx)
}

function drawShell(ctx: Ctx): void {
  const width = RIGHT - HALL.left

  drawPanels(
    ctx,
    { left: HALL.right, top: CEILING, width: RIGHT - HALL.right, height: FLOOR - CEILING },
    { color: WALL.body, width: 40, height: 24, seed: 2 },
  )

  fillRect(ctx, WALL.base, HALL.right, FLOOR - 6, RIGHT - HALL.right, 6)
  fillRect(ctx, '#0a0c12', HALL.left, CEILING, width, 10)
  fillRect(ctx, METAL.cap, LEFT - 2, CEILING - 4, RIGHT - LEFT + 2, 4)
  fillRect(ctx, METAL.light, LEFT - 2, CEILING - 4, RIGHT - LEFT + 2, 1)
  drawText(ctx, 'DATA CENTER', LEFT + 22, CEILING + 1, '#7ae8ff')

  for (const x of LIGHT_STRIPS) {
    fillRect(ctx, METAL.dark, x - 1, CEILING + 7, 18, 2)
    fillRect(ctx, '#cfe8ff', x, CEILING + 8, 16, 1)
  }
}

function drawGlassWall(ctx: Ctx): void {
  fillRect(ctx, METAL.dark, HALL.left, FLOOR - 5, HALL.right - HALL.left, 5)
  fillRect(ctx, METAL.light, HALL.left, FLOOR - 5, HALL.right - HALL.left, 1)

  for (let x = HALL.left + PANE; x < HALL.right; x += PANE) {
    drawColumn(ctx, x - COLUMN / 2)
  }

  drawColumn(ctx, HALL.right - COLUMN)
}

function drawColumn(ctx: Ctx, x: number): void {
  const top = CEILING + 10

  for (let dx = 0; dx < COLUMN; dx++) {
    fillRect(ctx, scaleColor('#2a303c', 1.12 - dx * 0.05), x + dx, top, 1, FLOOR - top)
  }

  for (let y = top + 22; y < FLOOR - 10; y += 26) {
    fillRect(ctx, '#181c24', x, y, COLUMN, 1)

    const boltOffsets = [2, 5]

    for (const dx of boltOffsets) {
      fillRect(ctx, '#4a505c', x + dx, y + 2, 1, 1)
    }
  }

  fillRect(ctx, METAL.light, x, top, 1, FLOOR - top)
  fillRect(ctx, '#12151c', x + COLUMN - 2, top, 2, FLOOR - top)
  fillRect(ctx, METAL.cap, x - 2, FLOOR - 8, COLUMN + 4, 8)
  fillRect(ctx, '#4c5160', x - 2, FLOOR - 8, COLUMN + 4, 1)
  fillRect(ctx, METAL.cap, x - 2, TRAY_Y + 4, COLUMN + 4, 5)
}

function drawCableTray(ctx: Ctx): void {
  fillRect(ctx, '#5a4e1a', HALL.left, TRAY_Y, RIGHT - HALL.left, 4)
  fillRect(ctx, '#a08a2a', HALL.left, TRAY_Y, RIGHT - HALL.left, 1)

  for (let x = HALL.left + 2; x < RIGHT; x += 6) {
    fillRect(ctx, '#7a6a22', x, TRAY_Y + 1, 1, 3)
  }
}

function drawChiller(ctx: Ctx): void {
  const left = FOG_CENTER - 34

  fillRect(ctx, METAL.dark, left, TRAY_Y + 5, 68, 10)
  fillRect(ctx, '#8a96aa', left + 1, TRAY_Y + 5, 66, 3)
  fillRect(ctx, METAL.light, left + 1, TRAY_Y + 8, 66, 4)

  const hangerOffsets = [8, 24, 40, 56]

  for (const dx of hangerOffsets) {
    fillRect(ctx, METAL.cap, left + dx, TRAY_Y + 14, 6, 4)
    fillRect(ctx, '#c8d8e8', left + dx + 1, TRAY_Y + 17, 4, 1)
  }

  const rodOffsets = [4, 62]

  for (const dx of rodOffsets) {
    fillRect(ctx, METAL.cap, left + dx, CEILING, 2, TRAY_Y + 5 - CEILING)
  }
}

function drawDisplayFrame(ctx: Ctx): void {
  const { x, y, width, height } = DISPLAY

  fillRect(ctx, METAL.dark, x - 2, y - 2, width + 4, height + 4)
  fillRect(ctx, METAL.light, x - 2, y - 2, width + 4, 1)
  fillRect(ctx, '#05070a', x, y, width, height)
  fillRect(ctx, METAL.dark, DC_CENTER - 1, TRAY_Y + 4, 2, y - TRAY_Y - 6)
}

function drawPowerRoom(ctx: Ctx): void {
  const left = HALL.right + 10
  const width = RIGHT - TILE - left

  drawPanels(
    ctx,
    { left, top: CEILING + 40, width, height: FLOOR - CEILING - 46 },
    { color: '#1c2029', width: 32, height: 26, seed: 7 },
  )

  fillRect(ctx, '#2a2f3a', left, CEILING + 40, width, 1)
  drawText(ctx, 'MAIN POWER', SOCKET.x + 22, SOCKET.y - 2, '#e8c02a')

  for (let x = left; x < left + width; x += 8) {
    fillRect(ctx, '#e8c02a', x, FLOOR - 10, 4, 4)
    fillRect(ctx, '#14161c', x + 4, FLOOR - 10, 4, 4)
  }

  fillRect(ctx, '#e8c02a', SOCKET.x - 27, SOCKET.y + 19, 56, 9)
  drawText(ctx, 'DO NOT UNPLUG', SOCKET.x - 25, SOCKET.y + 21, '#14161c')
  fillRect(ctx, '#4a505c', SOCKET.x - 8, SOCKET.y - 4, 16, 20)
  fillRect(ctx, '#2a2f3a', SOCKET.x - 6, SOCKET.y - 2, 12, 16)
  fillRect(ctx, '#0a0c10', SOCKET.x - 4, SOCKET.y + 3, 2, 4)
  fillRect(ctx, '#0a0c10', SOCKET.x + 2, SOCKET.y + 3, 2, 4)
}
