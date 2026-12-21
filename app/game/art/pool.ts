import { COLS, TILE, WORLD_HEIGHT } from '../constants'
import { isWater, WATER_Y, type Rider } from '../level'
import { fillEllipse, fillRect } from '../pixel'
import type { PoolFloat } from '../pool'

type Ctx = CanvasRenderingContext2D

interface Span {
  left: number
  right: number
}

const WATER = { surface: '#bff4ff', top: '#3ab8d8', middle: '#1a8ab0', deep: '#0e5a80' }
const LILO_STRIPES = [['#ff6aa8', '#ffe9f2'], ['#ffd84a', '#4a9ae8'], ['#7ae87a', '#ffffff']]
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
    if (Math.sin(x * 0.11 - clock * 1.7) > 0.93) fillRect(ctx, '#ffffff', x, WATER_Y + 2, 1, 1)
    if (Math.sin(x * 0.07 + clock * 1.1) > 0.9) fillRect(ctx, '#5ad0ec', x, WATER_Y + 7 + (x % 3), 1, 1)
  }
}

function drawFloat(ctx: Ctx, float: PoolFloat, index: number, clock: number): void {
  const x = Math.round(float.x)
  const top = Math.round(float.y)
  const half = Math.round(float.width / 2)
  fillEllipse(ctx, x, WATER_Y + 2, half, 1, 'rgba(10,60,90,.45)')
  if (float.kind === 'flamingo') drawFlamingoFloat(ctx, x, top, half, float.x < float.center)
  else drawLilo(ctx, x, top, half, LILO_STRIPES[index % LILO_STRIPES.length] ?? ['#fff', '#fff'])
  const fussing = float.dip > 0.3
  drawRider(ctx, float.rider, x, top, fussing && Math.floor(clock * 8) % 2 === 0, clock)
}

function drawLilo(ctx: Ctx, x: number, top: number, half: number, [stripe, base]: string[]): void {
  fillRect(ctx, base ?? '#fff', x - half + 1, top, half * 2 - 2, 3)
  fillRect(ctx, base ?? '#fff', x - half, top + 1, half * 2, 1)
  for (let sx = x - half + 2; sx < x + half - 1; sx += 4) fillRect(ctx, stripe ?? '#f6a', sx, top, 2, 3)
  fillRect(ctx, base ?? '#fff', x + half - 6, top - 1, 5, 1)
  fillRect(ctx, '#00000033', x - half + 1, top + 2, half * 2 - 2, 1)
}

function drawFlamingoFloat(ctx: Ctx, x: number, top: number, half: number, headLeft: boolean): void {
  const pink = '#ff7ab0'
  const shade = '#d84a88'
  fillRect(ctx, pink, x - half + 1, top, half * 2 - 2, 3)
  fillRect(ctx, pink, x - half, top + 1, half * 2, 1)
  fillRect(ctx, shade, x - half + 1, top + 2, half * 2 - 2, 1)
  const neckX = headLeft ? x - half + 2 : x + half - 4
  const side = headLeft ? -1 : 1
  for (let i = 1; i <= 9; i++) fillRect(ctx, pink, neckX + (i > 6 ? side : 0), top - i, 2, 1)
  fillRect(ctx, pink, neckX + side, top - 11, 3, 2)
  fillRect(ctx, '#1b1214', neckX + side + (headLeft ? 0 : 2), top - 11, 1, 1)
  fillRect(ctx, '#ffd84a', neckX + side * 3 + (headLeft ? 1 : 0), top - 10, 2, 1)
  fillRect(ctx, '#1b1214', neckX + side * 4 + (headLeft ? 1 : 0), top - 10, 1, 1)
}

function drawRider(ctx: Ctx, rider: Rider, x: number, top: number, fussing: boolean, clock: number): void {
  const y = top - 2
  fillRect(ctx, SKIN, x + 6, y, 3, 2)
  fillRect(ctx, '#1b1214', x + 7, y, 2, 1)
  fillRect(ctx, rider === 'sleeper' ? '#4a6ea8' : '#c0263a', x - 2, y + 1, 8, 1)
  fillRect(ctx, SKIN, x - 9, y + 1, 7, 1)
  if (fussing) {
    fillRect(ctx, SKIN, x - 10, y - 2, 1, 3)
    fillRect(ctx, SKIN, x + 2, y - 3, 1, 3)
    return
  }
  if (rider === 'cocktail') drawCocktail(ctx, x + 3, y)
  if (rider === 'reader') {
    fillRect(ctx, SKIN, x + 5, y - 2, 1, 2)
    fillRect(ctx, '#f6eedc', x + 4, y - 5, 5, 3)
    fillRect(ctx, '#c0263a', x + 5, y - 4, 3, 1)
  }
  if (rider === 'sleeper') drawSnore(ctx, x + 8, y - 4, clock)
}

function drawCocktail(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, SKIN, x, y - 2, 1, 2)
  fillRect(ctx, '#ff9a4a', x - 1, y - 5, 3, 2)
  fillRect(ctx, '#e8e4dc', x, y - 3, 1, 1)
  fillRect(ctx, '#ffd84a', x + 1, y - 7, 2, 1)
  fillRect(ctx, '#7ae87a', x + 1, y - 6, 1, 1)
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
