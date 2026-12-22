import { ROWS, TILE } from '../constants'
import { HQ_DOOR_COL, UNDERGROUND_X } from '../level'
import { fillRect, seededRandom } from '../pixel'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const ROOF_Y = 32
export const CEILING_Y = 46
const CONCRETE = { wall: '#c4c8d2', shade: '#a4a8b4', line: '#8c909c' }
const METAL = { cap: '#3a3e4a', light: '#6a7080', dark: '#24262e' }
const GLASS = { dark: '#16203a', frame: '#2a3040', glare: '#2e4468' }
const SCREEN_LIGHTS = ['#9ad0ff', '#ffd890', '#b48cff', '#00dc82']
const LEAVES = ['#2e6a34', '#3e8a40', '#4aa04a']
const DOOR_X = HQ_DOOR_COL * TILE
const DOOR_TOP = 7 * TILE
const SECTION = '#0a0c12'

export function drawSectionWall(ctx: Ctx): void {
  const inner = DOOR_X + TILE
  fillRect(ctx, CONCRETE.shade, DOOR_X, ROOF_Y, TILE, DOOR_TOP - ROOF_Y - 2)
  fillRect(ctx, CONCRETE.line, DOOR_X, ROOF_Y, 1, DOOR_TOP - ROOF_Y - 2)
  fillRect(ctx, SECTION, inner - 3, ROOF_Y - 4, 3, FLOOR - ROOF_Y + 4)
  fillRect(ctx, SECTION, DOOR_X, CEILING_Y - 4, TILE, 4)
  fillRect(ctx, METAL.light, DOOR_X - 3, FLOOR - 1, TILE + 3, 1)
  fillRect(ctx, METAL.dark, DOOR_X - 3, FLOOR, TILE + 3, 2)
}

export function drawHeadquarters(ctx: Ctx): void {
  drawFacade(ctx, 16 * TILE + 8, DOOR_X)
  drawSignBoard(ctx, 16 * TILE + 18, 36, 118, 14)
  drawShell(ctx)
}

function drawRoofCap(ctx: Ctx, left: number, width: number): void {
  fillRect(ctx, METAL.cap, left - 2, ROOF_Y - 4, width + 4, 4)
  fillRect(ctx, METAL.light, left - 2, ROOF_Y - 4, width + 4, 1)
  fillRect(ctx, METAL.dark, left - 2, ROOF_Y, width + 4, 1)
}

function drawFacade(ctx: Ctx, left: number, right: number): void {
  const width = right - left
  fillRect(ctx, CONCRETE.wall, left, ROOF_Y, width, FLOOR - ROOF_Y)
  fillRect(ctx, CONCRETE.shade, left, ROOF_Y, width, 2)
  for (let x = left + 40; x < right; x += 48) fillRect(ctx, CONCRETE.line, x, ROOF_Y, 1, FLOOR - ROOF_Y)
  drawRoofCap(ctx, left, width)
  const random = seededRandom(3)
  for (let y = ROOF_Y + 22; y + 18 < FLOOR - 24; y += 30) drawWindowBand(ctx, left + 8, width - 16, y, random)
  drawPlanters(ctx, left, width, 4)
}

function drawWindowBand(ctx: Ctx, left: number, width: number, y: number, random: () => number): void {
  fillRect(ctx, GLASS.frame, left, y - 1, width, 18)
  for (let x = left + 1; x + 10 <= left + width; x += 12) {
    fillRect(ctx, GLASS.dark, x, y, 10, 16)
    fillRect(ctx, GLASS.glare, x + 1, y + 1, 1, 6)
    if (random() > 0.55) {
      const light = SCREEN_LIGHTS[Math.floor(random() * SCREEN_LIGHTS.length)] ?? '#fff'
      fillRect(ctx, light, x + 3, y + 9, 5, 3)
      fillRect(ctx, GLASS.frame, x + 5, y + 12, 1, 2)
    }
  }
  fillRect(ctx, CONCRETE.line, left - 2, y + 17, width + 4, 2)
}

function drawPlanters(ctx: Ctx, left: number, width: number, seed: number): void {
  const random = seededRandom(seed)
  for (let i = 0; i < width / 4; i++) {
    const x = left + random() * width
    const y = ROOF_Y - 6 - random() * 3
    fillRect(ctx, LEAVES[i % LEAVES.length] ?? '#3a8a3a', x, y, 2, 2)
  }
}

function drawSignBoard(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fillRect(ctx, '#0d1117', x, y, width, height)
  fillRect(ctx, '#30363d', x, y, width, 1)
}

function drawShell(ctx: Ctx): void {
  const width = UNDERGROUND_X - DOOR_X
  fillRect(ctx, CONCRETE.wall, DOOR_X, ROOF_Y, width, CEILING_Y - ROOF_Y - 4)
  fillRect(ctx, CONCRETE.shade, DOOR_X, ROOF_Y, width, 2)
  fillRect(ctx, CONCRETE.line, DOOR_X, CEILING_Y - 5, width, 1)
  fillRect(ctx, '#14161e', DOOR_X, CEILING_Y - 4, width, 4)
  drawRoofCap(ctx, DOOR_X, width)
  drawPlanters(ctx, DOOR_X, width, 9)
  for (let x = DOOR_X + 60; x < UNDERGROUND_X - 40; x += 160) drawRoofVent(ctx, x)
  drawDoorway(ctx)
}

function drawRoofVent(ctx: Ctx, x: number): void {
  fillRect(ctx, '#8a8e9a', x, ROOF_Y - 14, 18, 10)
  fillRect(ctx, METAL.cap, x - 1, ROOF_Y - 16, 20, 2)
  for (let y = ROOF_Y - 12; y < ROOF_Y - 5; y += 2) fillRect(ctx, '#5a5e6a', x + 2, y, 14, 1)
}

function drawDoorway(ctx: Ctx): void {
  fillRect(ctx, '#2a3040', DOOR_X, DOOR_TOP, TILE, FLOOR - DOOR_TOP)
  fillRect(ctx, '#3a4256', DOOR_X, DOOR_TOP, TILE, 2)
  fillRect(ctx, METAL.dark, DOOR_X - 3, DOOR_TOP, 3, FLOOR - DOOR_TOP)
  fillRect(ctx, '#7ae8ff', DOOR_X - 2, DOOR_TOP + 2, 1, FLOOR - DOOR_TOP - 2)
  fillRect(ctx, METAL.dark, DOOR_X - 3, DOOR_TOP - 2, 22, 2)
  fillRect(ctx, '#1e2a40', DOOR_X + 16, DOOR_TOP, 10, FLOOR - DOOR_TOP)
  fillRect(ctx, '#3a5a80', DOOR_X + 17, DOOR_TOP + 2, 1, 20)
  fillRect(ctx, METAL.light, DOOR_X + 16, DOOR_TOP, 10, 1)
  fillRect(ctx, METAL.light, DOOR_X + 25, DOOR_TOP, 1, FLOOR - DOOR_TOP)
}
