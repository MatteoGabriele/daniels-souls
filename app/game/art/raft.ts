import { WATER_Y } from '../level'
import { drawText, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

const WOOD = { plankA: '#d8a868', plankB: '#c4925a', gap: '#5a3a1e', beam: '#a8713e', beamTop: '#c88c52', grain: '#8a5a30', beamBottom: '#6a4222' }
const LOG = { top: '#7a5434', body: '#5e3e22', bottom: '#3e2814', ring: '#c8a070', core: '#8a6440' }
const ROPE = ['#e0cc98', '#a89060']
const CANVAS = { cloth: '#c4b89e', shade: '#a0947c', seam: '#8a7e68', text: '#1e5a3a' }
const MAST = { pole: '#8a5a30', light: '#b07a44' }
const NUXT_GREEN = '#00dc82'
const WATER_TINT = 'rgba(20,70,100,.45)'

export function drawRaft(ctx: Ctx, x: number, top: number, half: number, clock: number): void {
  const left = x - half
  const width = half * 2
  drawLogs(ctx, left - 1, top + 4, width + 2)
  drawDeck(ctx, left, top, width)
  drawBeam(ctx, left, top + 1, width)
  drawMast(ctx, x + 4, top, clock)
  fillRect(ctx, WATER_TINT, left - 1, WATER_Y + 2, width + 2, Math.max(0, top + 8 - WATER_Y - 2))
  drawFoam(ctx, left - 2, x + half + 1, clock)
}

function drawDeck(ctx: Ctx, left: number, top: number, width: number): void {
  for (let i = 0; i < width; i++) {
    const plank = Math.floor(i / 5)
    const color = i % 5 === 4 ? WOOD.gap : plank % 2 ? WOOD.plankB : WOOD.plankA
    fillRect(ctx, color, left + i, top, 1, 1)
  }
}

function drawBeam(ctx: Ctx, left: number, top: number, width: number): void {
  fillRect(ctx, WOOD.beamTop, left, top, width, 1)
  fillRect(ctx, WOOD.beam, left, top + 1, width, 2)
  fillRect(ctx, WOOD.beamBottom, left, top + 3, width, 1)
  for (let i = 3; i < width - 3; i += 7) fillRect(ctx, WOOD.grain, left + i, top + 1 + (i % 2), 3, 1)
  for (const rope of [left + 3, left + width - 4]) {
    for (let y = 0; y < 4; y++) fillRect(ctx, ROPE[y % 2] ?? '#fff', rope, top + y, 2, 1)
  }
}

function drawLogs(ctx: Ctx, left: number, top: number, width: number): void {
  fillRect(ctx, LOG.top, left, top, width, 1)
  fillRect(ctx, LOG.body, left, top + 1, width, 2)
  fillRect(ctx, LOG.bottom, left, top + 3, width, 1)
  for (let i = 5; i < width - 4; i += 9) fillRect(ctx, LOG.bottom, left + i, top + 1, 2, 1)
  for (const end of [left, left + width - 3]) {
    fillRect(ctx, LOG.ring, end, top, 3, 4)
    fillRect(ctx, LOG.core, end + 1, top + 1, 1, 2)
  }
}

function drawMast(ctx: Ctx, x: number, deck: number, clock: number): void {
  const top = deck - 22
  fillRect(ctx, MAST.pole, x, top, 1, 22)
  fillRect(ctx, MAST.light, x, top, 1, 1)
  fillRect(ctx, MAST.pole, x - 9, top + 3, 19, 1)
  const billow = Math.floor(clock * 2) % 2
  fillRect(ctx, CANVAS.cloth, x - 9, top + 4, 19, 11)
  fillRect(ctx, CANVAS.shade, x - 9, top + 14, 19, 1)
  fillRect(ctx, CANVAS.shade, x - 9 + billow, top + 15, 19 - billow * 2, 1)
  fillRect(ctx, CANVAS.seam, x, top + 4, 1, 11)
  drawText(ctx, 'SHIP', x - 7, top + 4, CANVAS.text)
  drawText(ctx, 'IT', x - 3, top + 10, CANVAS.text)
  drawPennant(ctx, x + 1, top, clock)
}

function drawPennant(ctx: Ctx, x: number, top: number, clock: number): void {
  const wave = Math.floor(clock * 5) % 2
  fillRect(ctx, NUXT_GREEN, x, top, 5, 1)
  fillRect(ctx, NUXT_GREEN, x, top + 1, 3 + wave, 1)
  fillRect(ctx, NUXT_GREEN, x, top + 2, 1 + wave, 1)
}

function drawFoam(ctx: Ctx, left: number, right: number, clock: number): void {
  const lap = Math.floor(clock * 3) % 2
  fillRect(ctx, '#d8f0f8', left - lap, WATER_Y, 2, 1)
  fillRect(ctx, '#d8f0f8', right + lap - 1, WATER_Y, 2, 1)
}
