import { ROWS, TILE, WORLD_HEIGHT } from '../constants'
import { fillEllipse, fillRect, seededRandom } from '../pixel'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const LIME = { wash: '#f2e8da', shade: '#d8ccbc', line: '#c8bcac' }
const TERRACOTTA = { tile: '#b8503a', dark: '#8a3a2a', light: '#d0704a' }
const SHUTTER = '#2a6ab0'
const FLOWERS = ['#e0308a', '#ff5aa8', '#c02070']
const LEAF = '#4a8a3a'

export function drawVilla(ctx: Ctx): void {
  drawFacade(ctx, 16 * TILE, 17 * TILE, 34)
  drawSignBoard(ctx, 16 * TILE + 18, 36, 118, 14)
  drawPoolBar(ctx)
  drawLowWall(ctx, 77 * TILE, 147 * TILE)
  drawChimney(ctx, 153 * TILE, 20, 26)
  drawChimney(ctx, 161 * TILE, 50, 12)
  drawCourtyard(ctx, 177 * TILE, 227 * TILE, 40)
}

function drawEave(ctx: Ctx, left: number, width: number, top: number): void {
  fillRect(ctx, TERRACOTTA.tile, left - 2, top - 6, width + 4, 6)
  for (let x = left - 2; x < left + width + 2; x += 4) fillEllipse(ctx, x + 2, top - 1, 2, 1, TERRACOTTA.dark)
  fillRect(ctx, TERRACOTTA.light, left - 2, top - 6, width + 4, 1)
}

function drawFacade(ctx: Ctx, left: number, width: number, top: number): void {
  fillRect(ctx, LIME.wash, left, top, width, WORLD_HEIGHT - top)
  fillRect(ctx, LIME.shade, left, top, width, 2)
  drawEave(ctx, left, width, top)
  for (let i = 0; i < 6; i++) drawArchedWindow(ctx, left + 22 + i * 40, 66)
  drawBougainvillea(ctx, left, top, width, 3)
}

function drawArchedWindow(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#3a2440', x, y + 6, 14, 22)
  fillEllipse(ctx, x + 7, y + 6, 7, 6, '#3a2440')
  fillRect(ctx, '#ffc870', x + 3, y + 12, 8, 1)
  fillRect(ctx, SHUTTER, x - 5, y + 4, 4, 24)
  fillRect(ctx, SHUTTER, x + 15, y + 4, 4, 24)
  for (let k = 0; k < 24; k += 3) {
    fillRect(ctx, '#1a4a80', x - 5, y + 4 + k, 4, 1)
    fillRect(ctx, '#1a4a80', x + 15, y + 4 + k, 4, 1)
  }
  fillRect(ctx, LIME.line, x - 6, y + 28, 26, 2)
}

function drawBougainvillea(ctx: Ctx, left: number, top: number, width: number, seed: number): void {
  const random = seededRandom(seed)
  for (let i = 0; i < width / 3; i++) {
    const x = left + random() * width
    const y = top + random() * 10 + (random() > 0.85 ? random() * 40 : 0)
    fillRect(ctx, LEAF, x, y, 2, 2)
    fillRect(ctx, FLOWERS[i % FLOWERS.length] ?? '#f0a', x + (random() > 0.5 ? 1 : -1), y - 1, 2, 2)
  }
}

function drawSignBoard(ctx: Ctx, x: number, y: number, width: number, height: number): void {
  fillRect(ctx, '#2a1430', x, y, width, height)
  fillRect(ctx, '#4a2448', x, y, width, 1)
}

function drawPoolBar(ctx: Ctx): void {
  const left = 78 * TILE
  const right = 91 * TILE
  fillRect(ctx, '#5a3a20', 80 * TILE, 56, 8 * TILE, 44)
  for (const y of [70, 98]) fillRect(ctx, '#7a5230', 80 * TILE, y, 8 * TILE, 2)
  for (let i = 0; i < 30; i++) fillRect(ctx, ['#3a8a4a', '#c0263a', '#e8c050', '#5a7ad0'][i % 4] ?? '#fff', 80 * TILE + 4 + i * 4, 62 + (i % 2) * 28, 2, 7)
  for (const x of [left, right - 4]) fillRect(ctx, '#6a4424', x, 30, 4, FLOOR - 30)
  for (let y = 16; y < 34; y++) {
    const inset = Math.max(0, 18 - y)
    fillRect(ctx, y % 3 ? '#c8963a' : '#a87a2a', left - 8 + inset, y, right - left + 16 - inset * 2, 1)
  }
  for (let x = left - 8; x < right + 8; x += 2) fillRect(ctx, '#a07028', x, 34, 1, 2 + ((x * 7) % 4))
  drawLanterns(ctx, right + 4, 112 * TILE, 30)
}

function drawLanterns(ctx: Ctx, from: number, to: number, y: number): void {
  const colors = ['#ffd070', '#ff7ab0', '#7ae8ff']
  for (let x = from; x < to; x++) {
    const sag = Math.sin(((x - from) / 80) * Math.PI * 2) * 6 + 8
    fillRect(ctx, '#3a2a2a', x, y + Math.abs(sag), 1, 1)
    if ((x - from) % 14 === 0) fillRect(ctx, colors[((x - from) / 14) % 3] ?? '#fff', x - 1, y + Math.abs(sag) + 1, 3, 3)
  }
}

function drawLowWall(ctx: Ctx, left: number, right: number): void {
  const top = FLOOR - 34
  fillRect(ctx, LIME.wash, left, top, right - left, 34)
  fillRect(ctx, TERRACOTTA.tile, left, top - 2, right - left, 3)
  fillRect(ctx, TERRACOTTA.light, left, top - 2, right - left, 1)
  for (let x = left + 6; x < right; x += 22) fillRect(ctx, '#2f6a9a', x, top + 10, 12, 8)
  for (let x = left; x < right; x += 4) fillRect(ctx, x % 8 ? '#3a8ac0' : '#f2e8da', x, top + 26, 4, 2)
  drawBougainvillea(ctx, left, top - 4, right - left, 5)
}

function drawChimney(ctx: Ctx, x: number, top: number, width: number): void {
  fillRect(ctx, LIME.wash, x, top, width, FLOOR - top)
  fillRect(ctx, LIME.shade, x + width - 3, top, 3, FLOOR - top)
  fillRect(ctx, TERRACOTTA.tile, x - 2, top - 4, width + 4, 4)
  fillRect(ctx, TERRACOTTA.light, x - 2, top - 4, width + 4, 1)
}

function drawCourtyard(ctx: Ctx, left: number, right: number, top: number): void {
  fillRect(ctx, LIME.wash, left, top, right - left, WORLD_HEIGHT - top)
  drawEave(ctx, left, right - left, top)
  for (let x = left + 20; x + 40 < right; x += 64) {
    ctx.clearRect(x, 76, 40, FLOOR - 76)
    for (let row = 0; row < 14; row++) {
      const half = Math.round(20 * Math.sqrt(1 - (1 - row / 14) ** 2))
      ctx.clearRect(x + 20 - half, 62 + row, half * 2, 1)
    }
    fillRect(ctx, LIME.line, x - 2, FLOOR - 4, 2, 4)
    fillRect(ctx, LIME.line, x + 40, FLOOR - 4, 2, 4)
  }
  drawBougainvillea(ctx, left, top, right - left, 9)
}
