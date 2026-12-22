import { COLS, TILE, WORLD_HEIGHT } from '../constants'
import { isWater, WATER_Y, type Rider } from '../level'
import { drawText, fillEllipse, fillRect } from '../pixel'
import type { PoolFloat } from '../pool'

type Ctx = CanvasRenderingContext2D

interface Span {
  left: number
  right: number
}

const WATER = { surface: '#9ad0e0', top: '#1e5a78', middle: '#123e5a', deep: '#0a2238' }
const NOODLE_COLORS = [['#7ae87a', '#4ab84a'], ['#ff6aa8', '#d84a88']]
const HOODIES = ['#4a6ea8', '#3a3e4a', '#7a3aa8']
const SKIN = '#ebb48a'

function findSpans(): Span[] {
  const spans: Span[] = []
  for (let col = 0; col < COLS; col++) {
    if (!isWater(col)) continue
    const last = spans[spans.length - 1]
    if (last && last.right === col * TILE) last.right += TILE
    else spans.push({ left: col * TILE, right: (col + 1) * TILE })
  }
  return spans
}

const SPANS = findSpans()

export function drawPool(ctx: Ctx, floats: PoolFloat[], clock: number): void {
  for (const span of SPANS) drawWater(ctx, span, clock)
  floats.forEach((float, i) => drawFloat(ctx, float, i, clock))
}

function drawWater(ctx: Ctx, span: Span, clock: number): void {
  const width = span.right - span.left
  fillRect(ctx, WATER.top, span.left, WATER_Y, width, 4)
  fillRect(ctx, WATER.middle, span.left, WATER_Y + 4, width, 8)
  fillRect(ctx, WATER.deep, span.left, WATER_Y + 12, width, WORLD_HEIGHT - WATER_Y - 12)
  for (let x = span.left; x < span.right; x++) {
    const wave = Math.round(Math.sin(x * 0.25 + clock * 3) * 0.7)
    fillRect(ctx, WATER.surface, x, WATER_Y + wave, 1, 1)
    if (Math.sin(x * 0.11 - clock * 1.7) > 0.93) fillRect(ctx, '#c86a40', x, WATER_Y + 2, 1, 1)
    if (Math.sin(x * 0.07 + clock * 1.1) > 0.9) fillRect(ctx, '#3a8aa8', x, WATER_Y + 7 + (x % 3), 1, 1)
  }
}

function drawFloat(ctx: Ctx, float: PoolFloat, index: number, clock: number): void {
  const x = Math.round(float.x)
  const top = Math.round(float.y)
  const half = Math.round(float.width / 2)
  fillEllipse(ctx, x, WATER_Y + 2, half, 1, 'rgba(10,60,90,.45)')
  if (float.kind === 'raft') drawRaft(ctx, x, top, half, clock)
  else if (float.kind === 'duck') drawDuck(ctx, x, top, half)
  else drawNoodle(ctx, x, top, half, NOODLE_COLORS[index % NOODLE_COLORS.length] ?? ['#fff', '#ccc'])
  const fussing = float.dip > 0.3
  const hoodie = HOODIES[index % HOODIES.length] ?? '#4a6ea8'
  drawRider(ctx, float.rider, x, top, hoodie, fussing && Math.floor(clock * 8) % 2 === 0, clock)
}

function drawRaft(ctx: Ctx, x: number, top: number, half: number, clock: number): void {
  fillRect(ctx, '#c9a06a', x - half, top, half * 2, 6)
  fillRect(ctx, '#e0bc84', x - half, top, half * 2, 1)
  fillRect(ctx, '#8a6438', x - half, top + 6, half * 2, 1)
  drawText(ctx, 'SHIP IT', x - 14, top + 1, '#3a2410')
  const poleX = x + half - 4
  fillRect(ctx, '#e8e4dc', poleX, top - 12, 1, 12)
  const wave = Math.floor(clock * 4) % 2
  fillRect(ctx, '#00dc82', poleX + 1, top - 12, 6, 3)
  fillRect(ctx, '#00dc82', poleX + 1, top - 9, 5 + wave, 1)
}

function drawDuck(ctx: Ctx, x: number, top: number, half: number): void {
  const yellow = '#ffd84a'
  const shade = '#e0a82a'
  fillRect(ctx, yellow, x - half + 1, top, half * 2 - 2, 3)
  fillRect(ctx, yellow, x - half, top + 1, half * 2, 2)
  fillRect(ctx, shade, x - half + 1, top + 3, half * 2 - 2, 1)
  const headX = x - half + 1
  fillRect(ctx, yellow, headX, top - 6, 6, 6)
  fillRect(ctx, yellow, headX + 1, top - 7, 4, 1)
  fillRect(ctx, '#1b1214', headX + 1, top - 5, 1, 1)
  fillRect(ctx, '#ff9f40', headX - 3, top - 3, 3, 2)
  fillRect(ctx, yellow, x + half - 2, top - 2, 2, 2)
  fillRect(ctx, shade, x - 2, top + 1, 5, 1)
}

function drawNoodle(ctx: Ctx, x: number, top: number, half: number, [body, shade]: string[]): void {
  fillRect(ctx, body ?? '#7ae87a', x - half, top, half * 2, 3)
  fillRect(ctx, shade ?? '#4ab84a', x - half, top + 2, half * 2, 1)
  for (let sx = x - half + 3; sx < x + half; sx += 5) fillRect(ctx, shade ?? '#4ab84a', sx, top, 1, 2)
}

function drawRider(ctx: Ctx, rider: Rider, x: number, top: number, hoodie: string, fussing: boolean, clock: number): void {
  if (rider === 'none') return
  const y = top - 2
  fillRect(ctx, SKIN, x + 6, y, 3, 2)
  fillRect(ctx, '#1b1214', x + 7, y, 2, 1)
  fillRect(ctx, hoodie, x - 2, y + 1, 8, 1)
  fillRect(ctx, '#3d5a9e', x - 9, y + 1, 7, 1)
  if (fussing) {
    fillRect(ctx, SKIN, x - 10, y - 2, 1, 3)
    fillRect(ctx, SKIN, x + 2, y - 3, 1, 3)
    return
  }
  if (rider === 'coder') drawLapLaptop(ctx, x + 1, y, clock)
  if (rider === 'laptop') drawRaisedLaptop(ctx, x + 3, y)
  if (rider === 'sleeper') drawSnore(ctx, x + 8, y - 4, clock)
}

function drawLapLaptop(ctx: Ctx, x: number, y: number, clock: number): void {
  fillRect(ctx, '#8a8e9a', x - 1, y, 5, 1)
  fillRect(ctx, '#2a2e38', x + 3, y - 4, 1, 4)
  fillRect(ctx, Math.floor(clock * 3) % 2 ? '#9ad0ff' : '#7ab0e0', x + 2, y - 4, 1, 3)
}

function drawRaisedLaptop(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, SKIN, x, y - 3, 1, 3)
  fillRect(ctx, SKIN, x + 3, y - 3, 1, 3)
  fillRect(ctx, '#8a8e9a', x - 1, y - 4, 6, 1)
  fillRect(ctx, '#2a2e38', x - 1, y - 8, 6, 4)
  fillRect(ctx, '#9ad0ff', x, y - 7, 4, 2)
}

function drawSnore(ctx: Ctx, x: number, y: number, clock: number): void {
  const rise = (clock * 0.7) % 1
  ctx.globalAlpha = 1 - rise
  const zx = Math.round(x + rise * 4)
  const zy = Math.round(y - rise * 8)
  fillRect(ctx, '#ffffff', zx, zy, 3, 1)
  fillRect(ctx, '#ffffff', zx + 1, zy + 1, 1, 1)
  fillRect(ctx, '#ffffff', zx, zy + 2, 3, 1)
  ctx.globalAlpha = 1
}
