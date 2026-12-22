import { ROWS, TILE } from '../constants'
import { HQ_DOOR_COL, SERVER_HALL_COL } from '../level'
import { addGlow, drawText, fillRect, seededRandom } from '../pixel'
import { CEILING_Y } from './headquarters'
import { DESKS, drawSeatedAgent, drawTyping } from './seatedAgent'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const LEFT = (HQ_DOOR_COL + 1) * TILE
const RIGHT = SERVER_HALL_COL * TILE
const WALL = { body: '#3a4054', seam: '#454c62', skirting: '#20242e' }
const WINDOW = { top: CEILING_Y + 14, height: 40 }
const LIGHT_PITCH = 48
const PILLAR_PITCH = 128
const NEON = { x: LEFT + 60, y: CEILING_Y + 2 }
const TICKER = { x: LEFT + 420, y: CEILING_Y + 2 }
const CABINET = { left: 76 * TILE, right: 78 * TILE, top: 8 * TILE }
const SHELF = { left: 78 * TILE, right: 81 * TILE, y: 6 * TILE }

export const OFFICE_LIGHTS: number[] = []
for (let x = LEFT + 20; x < RIGHT - 16; x += LIGHT_PITCH) OFFICE_LIGHTS.push(x)

export function drawOffice(ctx: Ctx): void {
  const width = RIGHT - LEFT
  fillRect(ctx, WALL.body, LEFT, CEILING_Y, width, FLOOR - CEILING_Y)
  for (let x = LEFT + 32; x < RIGHT; x += 64) fillRect(ctx, WALL.seam, x, CEILING_Y, 1, FLOOR - CEILING_Y)
  drawWindows(ctx)
  fillRect(ctx, WALL.skirting, LEFT, FLOOR - 6, width, 6)
  for (let x = LEFT + 70; x < RIGHT - 10; x += PILLAR_PITCH) drawPillar(ctx, x)
  for (const x of OFFICE_LIGHTS) {
    fillRect(ctx, '#2a2e38', x - 1, CEILING_Y, 20, 2)
    fillRect(ctx, '#e8f0ff', x, CEILING_Y + 1, 18, 1)
  }
  fillRect(ctx, '#0a0d16', NEON.x - 4, NEON.y, 64, 12)
  fillRect(ctx, '#0a0d16', TICKER.x, TICKER.y, 52, 11)
  drawPlant(ctx, LEFT + 6, FLOOR)
  drawPlant(ctx, 61 * TILE + 4, FLOOR)
  drawWaterCooler(ctx, 74 * TILE + 4, FLOOR)
  DESKS.forEach((desk) => drawSeatedAgent(ctx, desk))
}

function drawWindows(ctx: Ctx): void {
  const random = seededRandom(17)
  const { top, height } = WINDOW
  fillRect(ctx, '#2a3040', LEFT, top - 2, RIGHT - LEFT, height + 4)
  for (let x = LEFT + 2; x + 30 <= RIGHT; x += 32) {
    fillRect(ctx, '#0a1020', x, top, 30, height)
    fillRect(ctx, '#101a30', x, top + height - 12, 30, 12)
    for (let k = 0; k < 6; k++) fillRect(ctx, random() > 0.5 ? '#ffd890' : '#7ab0ff', x + random() * 29, top + height - 10 + random() * 8, 1, 1)
    fillRect(ctx, '#1a2a48', x + 3, top + 2, 1, 14)
    fillRect(ctx, '#1a2a48', x + 5, top + 2, 1, 8)
  }
}

function drawPillar(ctx: Ctx, x: number): void {
  fillRect(ctx, '#5a5e6a', x, CEILING_Y, 8, FLOOR - CEILING_Y)
  fillRect(ctx, '#6e7280', x, CEILING_Y, 2, FLOOR - CEILING_Y)
  fillRect(ctx, '#2a2e38', x + 7, CEILING_Y, 1, FLOOR - CEILING_Y)
}

function drawPlant(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#d8dce4', x, floor - 8, 8, 8)
  fillRect(ctx, '#a8acb4', x, floor - 8, 8, 1)
  for (const [dx, dy, h] of [[1, -14, 7], [3, -18, 11], [5, -15, 8], [6, -12, 5]] as const) fillRect(ctx, '#3e8a40', x + dx, floor + dy, 1, h)
  for (const [dx, dy] of [[0, -15], [2, -19], [4, -17], [6, -16], [7, -13]] as const) fillRect(ctx, '#4aa04a', x + dx, floor + dy, 2, 1)
}

function drawWaterCooler(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#d8dce4', x, floor - 16, 9, 16)
  fillRect(ctx, '#a8acb4', x + 8, floor - 16, 1, 16)
  fillRect(ctx, '#7ab0e0', x + 1, floor - 26, 7, 10)
  fillRect(ctx, '#a8d0f0', x + 2, floor - 25, 2, 7)
  fillRect(ctx, '#3a3e4a', x + 3, floor - 11, 3, 2)
}

export function drawOfficeFurniture(ctx: Ctx): void {
  drawCabinets(ctx)
  drawShelf(ctx)
  drawPullRequestStack(ctx, 46 * TILE + 3, 8 * TILE, 5)
  drawPullRequestStack(ctx, 48 * TILE + 6, 8 * TILE, 9)
}

function drawCabinets(ctx: Ctx): void {
  const { left, right, top } = CABINET
  for (let x = left; x < right; x += 16) {
    fillRect(ctx, '#6a707e', x, top, 15, FLOOR - top)
    fillRect(ctx, '#8a909e', x, top, 15, 1)
    for (let y = top + 3; y < FLOOR - 4; y += 10) {
      fillRect(ctx, '#4a505c', x + 1, y + 8, 13, 1)
      fillRect(ctx, '#c8ccd4', x + 5, y + 3, 5, 1)
    }
  }
}

function drawShelf(ctx: Ctx): void {
  const { left, right, y } = SHELF
  for (const x of [left + 6, right - 8]) {
    fillRect(ctx, '#3a3e4a', x, y + 3, 2, 6)
    fillRect(ctx, '#3a3e4a', x - 4, y + 8, 6, 1)
  }
  for (let x = left + 12; x < right - 14; x += 5) fillRect(ctx, x % 2 ? '#7a3aa8' : '#3a6ac0', x, y - 9, 4, 9)
}

function drawPullRequestStack(ctx: Ctx, x: number, floor: number, sheets: number): void {
  for (let i = 0; i < sheets; i++) {
    const shift = (i * 3) % 2
    fillRect(ctx, i % 2 ? '#c8ccd4' : '#e8ecf0', x + shift, floor - 1 - i, 9, 1)
  }
  fillRect(ctx, '#3ae89a', x + 2, floor - sheets, 3, 1)
  fillRect(ctx, '#ff5370', x + 6, floor - sheets, 2, 1)
}

export function drawOfficeLife(ctx: Ctx, clock: number): void {
  for (const x of OFFICE_LIGHTS) addGlow(ctx, 'rgba(170,200,255,.22)', x + 9, CEILING_Y + 6, 22, 0.5)
  DESKS.forEach((desk) => drawTyping(ctx, desk, clock))
  drawText(ctx, 'NONSTOP', NEON.x, NEON.y + 2, '#d8f0ff', 2)
  addGlow(ctx, 'rgba(90,200,255,.3)', NEON.x + 28, NEON.y + 7, 34, 0.6)
  drawText(ctx, `PRS ${9000 + Math.floor(clock * 3)}`, TICKER.x + 4, TICKER.y + 3, '#3ae89a')
}
