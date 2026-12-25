import { TILE } from '../constants'
import { HQ_DOOR_COL, UNDERGROUND_X } from '../level'
import { fillRect, seededRandom } from '../pixel'
import { drawFacade } from './campus/facade'

type Ctx = CanvasRenderingContext2D

const ROOF_Y = 32
export const CEILING_Y = 46
const CONCRETE = { wall: '#c4c8d2', shade: '#a4a8b4', line: '#8c909c' }
const METAL = { cap: '#3a3e4a', light: '#6a7080', dark: '#24262e' }
const LEAVES = ['#2e6a34', '#3e8a40', '#4aa04a']
const DOOR_X = HQ_DOOR_COL * TILE

export function drawHeadquarters(ctx: Ctx): void {
  drawFacade(ctx)
  drawShell(ctx)
}

function drawRoofCap(ctx: Ctx, left: number, width: number): void {
  fillRect(ctx, METAL.cap, left, ROOF_Y - 4, width, 4)
  fillRect(ctx, METAL.light, left, ROOF_Y - 4, width, 1)
  fillRect(ctx, METAL.dark, left, ROOF_Y, width, 1)
}

function drawPlanters(ctx: Ctx, left: number, width: number, seed: number): void {
  const random = seededRandom(seed)
  for (let i = 0; i < width / 4; i++) {
    const x = left + random() * width
    const y = ROOF_Y - 6 - random() * 3
    fillRect(ctx, LEAVES[i % LEAVES.length] ?? '#3a8a3a', x, y, 2, 2)
  }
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
}

function drawRoofVent(ctx: Ctx, x: number): void {
  fillRect(ctx, '#8a8e9a', x, ROOF_Y - 14, 18, 10)
  fillRect(ctx, METAL.cap, x - 1, ROOF_Y - 16, 20, 2)
  for (let y = ROOF_Y - 12; y < ROOF_Y - 5; y += 2) fillRect(ctx, '#5a5e6a', x + 2, y, 14, 1)
}
