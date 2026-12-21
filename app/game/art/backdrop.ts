import { VIEW_WIDTH, WORLD_HEIGHT } from '../constants'
import { context2d, fillRect, seededRandom } from '../pixel'

export const COAST_WIDTH = 640

const HORIZON = 132
const SKY_BANDS: [top: number, color: string][] = [
  [0, '#07040c'], [30, '#0e0716'], [55, '#180a1e'], [80, '#2a0e22'], [100, '#421424'], [118, '#5e1c22'],
]
const SUN = { x: 236, y: 118, radius: 24 }
const SUN_COLORS = ['#e86a3a', '#d0542e', '#b04028', '#8a3022', '#6a241e']
const SUN_STRIPES = [121, 125, 128, 131]
const SEA = { top: '#1e1028', body: '#0e0816', glint: '#7a2a22', shine: '#b04a2e' }

export function createCanvas(width: number, height: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  return [canvas, context2d(canvas)]
}

function bandColor(y: number): string {
  let color = SKY_BANDS[0]?.[1] ?? '#000'
  for (const [top, band] of SKY_BANDS) if (y >= top) color = band
  return color
}

export function bakeSky(): HTMLCanvasElement {
  const random = seededRandom(7)
  const [canvas, ctx] = createCanvas(VIEW_WIDTH, WORLD_HEIGHT)
  for (let y = 0; y < HORIZON; y++) {
    fillRect(ctx, bandColor(y), 0, y, VIEW_WIDTH, 1)
    const next = bandColor(y + 2)
    if (next !== bandColor(y)) for (let x = y % 2; x < VIEW_WIDTH; x += 2) fillRect(ctx, next, x, y, 1, 1)
  }
  for (let i = 0; i < 40; i++) fillRect(ctx, random() > 0.6 ? '#d8d0e8' : '#5a4a78', random() * VIEW_WIDTH, random() * 70, 1, 1)
  for (let i = 0; i < 7; i++) {
    const y = 64 + Math.floor(random() * 34)
    fillRect(ctx, i % 2 ? '#3a1222' : '#260c1c', random() * VIEW_WIDTH - 20, y, 30 + random() * 60, 1)
  }
  drawSun(ctx)
  drawSea(ctx)
  return canvas
}

function drawSun(ctx: CanvasRenderingContext2D): void {
  for (let row = -SUN.radius; row <= SUN.radius; row++) {
    const y = SUN.y + row
    if (SUN_STRIPES.includes(y)) continue
    const half = Math.round(SUN.radius * Math.sqrt(1 - (row / SUN.radius) ** 2))
    const shade = SUN_COLORS[Math.min(SUN_COLORS.length - 1, Math.floor(((row + SUN.radius) / (SUN.radius * 2)) * SUN_COLORS.length))] ?? '#fff'
    fillRect(ctx, shade, SUN.x - half, y, half * 2 + 1, 1)
  }
}

function drawSea(ctx: CanvasRenderingContext2D): void {
  fillRect(ctx, SEA.body, 0, HORIZON, VIEW_WIDTH, WORLD_HEIGHT - HORIZON)
  fillRect(ctx, SEA.top, 0, HORIZON, VIEW_WIDTH, 2)
  for (let y = HORIZON + 2; y < WORLD_HEIGHT; y += 3) {
    const spread = 6 + (y - HORIZON) * 0.6
    for (let x = SUN.x - spread; x < SUN.x + spread; x += 5 + ((y * 7) % 4)) {
      fillRect(ctx, (x + y) % 3 ? SEA.glint : SEA.shine, x, y, 2 + ((x * 3) % 3), 1)
    }
  }
}

const hillHeight = (x: number) =>
  Math.sin((x / COAST_WIDTH) * Math.PI * 4) * 16 + Math.sin((x / COAST_WIDTH) * Math.PI * 10 + 1) * 6 + 10

export function bakeCoast(): HTMLCanvasElement {
  const random = seededRandom(11)
  const [canvas, ctx] = createCanvas(COAST_WIDTH, WORLD_HEIGHT)
  for (let x = 0; x < COAST_WIDTH; x++) {
    const height = Math.max(0, Math.round(hillHeight(x)))
    if (height > 0) fillRect(ctx, '#05030a', x, HORIZON - height, 1, height)
    if (height > 14) fillRect(ctx, '#140a1a', x, HORIZON - height, 1, 2)
  }
  for (let i = 0; i < 46; i++) {
    const x = Math.floor(random() * COAST_WIDTH)
    const wave = hillHeight(x)
    if (wave < 8) continue
    const y = HORIZON - Math.floor(random() * (wave - 4)) - 3
    fillRect(ctx, '#1e1626', x, y, 3, 2)
    if (random() > 0.7) fillRect(ctx, '#c07a30', x + 1, y + 1, 1, 1)
  }
  return canvas
}
