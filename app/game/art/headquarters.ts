import { ROWS, TILE, WORLD_HEIGHT } from '../constants'
import { fillEllipse, fillRect, seededRandom } from '../pixel'
import { drawBunting } from './hackProps'
import { drawPoolDeck } from './poolDeck'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const CONCRETE = { wall: '#c4c8d2', shade: '#a4a8b4', line: '#8c909c' }
const METAL = { cap: '#3a3e4a', light: '#6a7080', dark: '#24262e' }
const GLASS = { dark: '#16203a', frame: '#2a3040', glare: '#2e4468' }
const SCREEN_LIGHTS = ['#9ad0ff', '#ffd890', '#b48cff', '#00dc82']
const LEAVES = ['#2e6a34', '#3e8a40', '#4aa04a']
const SNACKS = ['#ff5370', '#ffd84a', '#00dc82', '#7ab0ff', '#ff9f40', '#b48cff', '#e8e4dc']
const TAP_HANDLES = ['#3a2410', '#d9ac75', '#00dc82']

export function drawHeadquarters(ctx: Ctx): void {
  drawOffice(ctx, 16 * TILE, 17 * TILE, 34, 3)
  drawSignBoard(ctx, 16 * TILE + 18, 36, 118, 14)
  drawSnackBar(ctx)
  drawLowWall(ctx, 77 * TILE, 147 * TILE)
  drawCoolingUnit(ctx, 153 * TILE, 20, 26)
  drawCoolingUnit(ctx, 161 * TILE, 50, 12)
  drawPoolDeck(ctx)
  drawBunting(ctx, 178 * TILE, 207 * TILE, 18)
  drawOffice(ctx, 210 * TILE, 18 * TILE, 70, 9)
}

function drawRoofCap(ctx: Ctx, left: number, width: number, top: number): void {
  fillRect(ctx, METAL.cap, left - 2, top - 4, width + 4, 4)
  fillRect(ctx, METAL.light, left - 2, top - 4, width + 4, 1)
  fillRect(ctx, METAL.dark, left - 2, top, width + 4, 1)
}

function drawOffice(ctx: Ctx, left: number, width: number, top: number, seed: number): void {
  fillRect(ctx, CONCRETE.wall, left, top, width, WORLD_HEIGHT - top)
  fillRect(ctx, CONCRETE.shade, left, top, width, 2)
  for (let x = left + 40; x < left + width; x += 48) fillRect(ctx, CONCRETE.line, x, top, 1, FLOOR - top)
  drawRoofCap(ctx, left, width, top)
  const random = seededRandom(seed)
  for (let y = top + 22; y + 18 < FLOOR - 24; y += 30) drawWindowBand(ctx, left + 8, width - 16, y, random)
  drawPlanters(ctx, left, top, width, seed)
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

function drawPlanters(ctx: Ctx, left: number, top: number, width: number, seed: number): void {
  const random = seededRandom(seed + 1)
  for (let i = 0; i < width / 4; i++) {
    const x = left + random() * width
    const y = top - 6 - random() * 3
    fillRect(ctx, LEAVES[i % LEAVES.length] ?? '#3a8a3a', x, y, 2, 2)
  }
}

function drawSignBoard(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fillRect(ctx, '#0d1117', x, y, width, height)
  fillRect(ctx, '#30363d', x, y, width, 1)
}

function drawSnackBar(ctx: Ctx): void {
  const left = 78 * TILE
  const right = 91 * TILE
  const wall = 80 * TILE
  fillRect(ctx, '#1a1d26', wall, 52, 8 * TILE, 52)
  fillRect(ctx, METAL.light, wall, 52, 8 * TILE, 1)
  for (const shelf of [68, 84, 100]) {
    fillRect(ctx, '#8a8e9a', wall, shelf, 8 * TILE, 2)
    for (let i = 0; i < 24; i++) {
      const color = SNACKS[(i * 3 + shelf + Math.floor(i / 4)) % SNACKS.length] ?? '#fff'
      fillRect(ctx, color, wall + 4 + i * 5, shelf - 7 + (i % 2), 4, 7 - (i % 2))
      fillRect(ctx, '#ffffff', wall + 5 + i * 5, shelf - 4, 2, 1)
    }
  }
  for (const x of [left, right - 4]) fillRect(ctx, METAL.light, x, 30, 3, FLOOR - 30)
  fillRect(ctx, METAL.cap, left - 8, 26, right - left + 16, 5)
  fillRect(ctx, METAL.light, left - 8, 26, right - left + 16, 1)
  fillRect(ctx, '#7ae8ff', left - 6, 31, right - left + 12, 1)
  drawTaps(ctx, 84 * TILE + 4, 8 * TILE)
  drawBunting(ctx, right + 4, 112 * TILE, 30)
}

function drawTaps(ctx: Ctx, x: number, counterTop: number): void {
  fillRect(ctx, '#c8d0d8', x, counterTop - 10, 22, 2)
  fillRect(ctx, '#8a8e9a', x + 2, counterTop - 8, 18, 8)
  TAP_HANDLES.forEach((color, i) => {
    fillRect(ctx, color, x + 3 + i * 7, counterTop - 17, 2, 7)
    fillRect(ctx, '#c8d0d8', x + 3 + i * 7, counterTop - 6, 2, 2)
  })
}

function drawLowWall(ctx: Ctx, left: number, right: number): void {
  const top = FLOOR - 34
  fillRect(ctx, CONCRETE.wall, left, top, right - left, 34)
  fillRect(ctx, METAL.cap, left, top - 2, right - left, 3)
  fillRect(ctx, METAL.light, left, top - 2, right - left, 1)
  for (let x = left + 6; x < right; x += 22) fillRect(ctx, GLASS.dark, x, top + 10, 12, 8)
  for (let x = left; x < right; x += 4) fillRect(ctx, x % 8 ? '#3a8ac0' : CONCRETE.wall, x, top + 26, 4, 2)
  drawPlanters(ctx, left, top + 2, right - left, 5)
}

function drawCoolingUnit(ctx: Ctx, x: number, top: number, width: number): void {
  fillRect(ctx, '#8a8e9a', x, top, width, FLOOR - top)
  fillRect(ctx, '#6a6e7a', x + width - 3, top, 3, FLOOR - top)
  fillRect(ctx, METAL.cap, x - 2, top - 4, width + 4, 4)
  fillRect(ctx, METAL.light, x - 2, top - 4, width + 4, 1)
  for (let y = top + 4; y < top + 22; y += 3) fillRect(ctx, '#5a5e6a', x + 2, y, width - 6, 1)
  if (width < 20) return
  fillEllipse(ctx, x + width / 2 - 1, top + 34, 7, 7, '#4a4e5a')
  fillEllipse(ctx, x + width / 2 - 1, top + 34, 5, 5, '#2a2e38')
  fillRect(ctx, '#6a6e7a', x + width / 2 - 6, top + 34, 10, 1)
  fillRect(ctx, '#6a6e7a', x + width / 2 - 1, top + 29, 1, 10)
}
