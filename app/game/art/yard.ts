import { ROWS, TILE } from '../constants'
import { YARD_END } from '../level'
import { fillEllipse, fillRect } from '../pixel'
import { drawBunting } from './hackProps'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const WALL = { body: '#6a6258', shade: '#544c44', edge: '#3a342e' }
const STONE = { body: '#5a5a64', shade: '#44444c', edge: '#1c1a20' }
const BULB = '#ffd890'
const CANS = ['#00dc82', '#ff5370', '#7ab0ff', '#ffd84a']
export const GATE_X = YARD_END - 18
export const BACK_DOOR_X = 36

export function drawYard(ctx: Ctx): void {
  drawAnnex(ctx)
  drawCypress(ctx, 122, FLOOR)
  drawCypress(ctx, 214, FLOOR)
  for (const [x, lean] of [[150, -1], [178, 1], [198, 0]] as const) drawOldGrave(ctx, x, FLOOR, lean)
  drawCross(ctx, 166, FLOOR)
  drawFence(ctx, 136, 226)
  drawGardenWall(ctx)
  drawBunting(ctx, 20, GATE_X + 4, 62)
}

function drawAnnex(ctx: Ctx): void {
  fillRect(ctx, WALL.body, 0, 60, 96, FLOOR - 60)
  fillRect(ctx, WALL.edge, 0, 56, 100, 4)
  for (let y = 66; y < FLOOR; y += 9) fillRect(ctx, WALL.shade, (y * 7) % 60, y, 22, 1)
  fillRect(ctx, '#2a1a12', BACK_DOOR_X - 9, FLOOR - 30, 18, 30)
  fillRect(ctx, '#ffb860', BACK_DOOR_X - 7, FLOOR - 28, 14, 28)
  fillRect(ctx, '#ffe2a0', BACK_DOOR_X - 5, FLOOR - 26, 4, 26)
  fillRect(ctx, '#3a2a20', BACK_DOOR_X + 2, FLOOR - 28, 5, 28)
  fillRect(ctx, WALL.edge, BACK_DOOR_X - 1, FLOOR - 42, 2, 6)
  fillRect(ctx, BULB, BACK_DOOR_X - 1, FLOOR - 36, 2, 2)
  fillRect(ctx, '#2a2020', 70, 82, 14, 10)
  fillRect(ctx, '#ffb860', 72, 84, 10, 6)
  drawCanCrates(ctx, 58, FLOOR)
  drawPizzaBoxes(ctx, 84, FLOOR)
  drawRecyclingBin(ctx, 12, FLOOR)
}

function drawCanCrates(ctx: Ctx, x: number, floor: number): void {
  for (const [dx, dy] of [[0, 0], [14, 0], [6, -9]] as const) {
    fillRect(ctx, '#2a3a5a', x + dx, floor - 9 + dy, 13, 9)
    fillRect(ctx, '#1a2440', x + dx, floor - 5 + dy, 13, 1)
    for (let k = 0; k < 4; k++) {
      fillRect(ctx, CANS[(k + dx) % CANS.length] ?? '#fff', x + dx + 1 + k * 3, floor - 12 + dy, 2, 3)
      fillRect(ctx, '#c8d0d8', x + dx + 1 + k * 3, floor - 12 + dy, 2, 1)
    }
  }
}

function drawPizzaBoxes(ctx: Ctx, x: number, floor: number): void {
  for (let i = 0; i < 6; i++) {
    const shift = (i * 3) % 4 - 1
    fillRect(ctx, '#c9a06a', x + shift, floor - 3 - i * 3, 14, 3)
    fillRect(ctx, '#e0bc84', x + shift, floor - 3 - i * 3, 14, 1)
    fillRect(ctx, '#c0263a', x + shift + 5, floor - 2 - i * 3, 4, 1)
  }
}

function drawRecyclingBin(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#2a4a7a', x, floor - 16, 16, 16)
  fillRect(ctx, '#1a3460', x - 1, floor - 18, 18, 3)
  for (let k = 3; k < 16; k += 4) fillRect(ctx, '#1a3460', x + k, floor - 14, 1, 12)
  fillRect(ctx, '#e8e4dc', x + 6, floor - 11, 4, 4)
  for (let k = 0; k < 4; k++) fillRect(ctx, CANS[k] ?? '#fff', x + 2 + k * 4, floor - 21, 2, 3)
}

function drawCypress(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#2a1a12', x - 1, floor - 8, 3, 8)
  for (let i = 0; i < 52; i++) {
    const half = Math.round(Math.sin((i / 52) * Math.PI) * 7 + 1)
    fillRect(ctx, i % 4 ? '#14281e' : '#1c3426', x - half, floor - 8 - i, half * 2 + 1, 1)
  }
}

function drawOldGrave(ctx: Ctx, x: number, floor: number, lean: number): void {
  fillEllipse(ctx, x, floor - 1, 8, 2, '#2a1c12')
  for (let row = 0; row < 12; row++) {
    const half = row < 3 ? [2, 4, 5][row] ?? 5 : 5
    const shift = Math.round((lean * (12 - row)) / 6)
    fillRect(ctx, STONE.edge, x - half - 1 + shift, floor - 14 + row, half * 2 + 2, 1)
    fillRect(ctx, row % 5 ? STONE.body : STONE.shade, x - half + shift, floor - 14 + row, half * 2, 1)
  }
}

function drawCross(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, STONE.edge, x - 1, floor - 18, 3, 18)
  fillRect(ctx, STONE.edge, x - 5, floor - 14, 11, 3)
  fillRect(ctx, STONE.body, x, floor - 17, 1, 16)
  fillRect(ctx, STONE.body, x - 4, floor - 13, 9, 1)
}

function drawFence(ctx: Ctx, from: number, to: number): void {
  fillRect(ctx, '#1a1418', from, FLOOR - 16, to - from, 1)
  fillRect(ctx, '#1a1418', from, FLOOR - 6, to - from, 1)
  for (let x = from; x <= to; x += 5) {
    fillRect(ctx, '#1a1418', x, FLOOR - 20, 1, 20)
    fillRect(ctx, '#2a2228', x, FLOOR - 21, 1, 1)
  }
}

function drawGardenWall(ctx: Ctx): void {
  const left = GATE_X - 14
  fillRect(ctx, '#c4c8d2', left, FLOOR - 64, YARD_END - left, 64)
  fillRect(ctx, '#3a3e4a', left - 2, FLOOR - 67, YARD_END - left + 2, 3)
  fillRect(ctx, '#6a7080', left - 2, FLOOR - 67, YARD_END - left + 2, 1)
  fillRect(ctx, '#0e0810', GATE_X - 9, FLOOR - 40, 18, 40)
  fillEllipse(ctx, GATE_X, FLOOR - 40, 9, 6, '#0e0810')
  fillRect(ctx, '#ffc870', GATE_X - 6, FLOOR - 40, 12, 40)
  fillEllipse(ctx, GATE_X, FLOOR - 40, 6, 4, '#ffc870')
  fillRect(ctx, '#ffe6b0', GATE_X - 2, FLOOR - 38, 4, 38)
  fillRect(ctx, '#3a2a20', GATE_X - 13, FLOOR - 52, 3, 5)
  fillRect(ctx, BULB, GATE_X - 13, FLOOR - 47, 3, 3)
}
