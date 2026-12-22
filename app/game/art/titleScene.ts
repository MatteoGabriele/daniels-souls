import { VIEW_HEIGHT, VIEW_WIDTH } from '../constants'
import { addGlow, context2d, fillEllipse, fillRect } from '../pixel'
import { bakeCoast, bakeSky } from './backdrop'

type Ctx = CanvasRenderingContext2D

const SUN_SHIFT = 76
const SHADOW = '#050207'
const RIM = '#4a1612'
const FLOOR_Y = 166

export function drawTitleScene(canvas: HTMLCanvasElement): void {
  canvas.width = VIEW_WIDTH
  canvas.height = VIEW_HEIGHT
  const ctx = context2d(canvas)
  const sky = bakeSky()
  ctx.drawImage(sky, -SUN_SHIFT, 0)
  ctx.drawImage(sky, 0, 0, SUN_SHIFT, VIEW_HEIGHT, VIEW_WIDTH - SUN_SHIFT, 0, SUN_SHIFT, VIEW_HEIGHT)
  ctx.drawImage(bakeCoast(), 0, 0, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  drawHeadquarters(ctx)
  drawPalm(ctx, 284, FLOOR_Y)
  drawBalustrade(ctx)
  drawHeadstone(ctx, 204, FLOOR_Y + 10)
  addGlow(ctx, 'rgba(242,182,50,.6)', 204, 128, 14)
  fillRect(ctx, '#fff6c8', 203, 127, 2, 2)
  drawTopShade(ctx)
}

function drawHeadquarters(ctx: Ctx): void {
  fillRect(ctx, SHADOW, 0, 52, 98, VIEW_HEIGHT - 52)
  fillRect(ctx, RIM, 0, 52, 100, 2)
  fillRect(ctx, '#2a0c0c', 97, 54, 1, VIEW_HEIGHT - 54)
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 7; col++) drawWindow(ctx, 6 + col * 13, 62 + row * 18, (row * 7 + col * 3) % 5)
  }
}

function drawWindow(ctx: Ctx, x: number, y: number, mood: number): void {
  fillRect(ctx, '#0c0a14', x, y, 9, 11)
  if (mood > 1) return
  fillRect(ctx, mood ? '#3a2c5a' : '#4a3018', x + 1, y + 1, 7, 9)
  fillRect(ctx, mood ? '#7a9ad0' : '#c08040', x + 2, y + 6, 4, 2)
  addGlow(ctx, mood ? 'rgba(120,150,255,.18)' : 'rgba(255,150,60,.2)', x + 4, y + 6, 10)
}

function drawPalm(ctx: Ctx, x: number, floor: number): void {
  let topX = x
  let topY = floor
  for (let i = 0; i < 70; i++) {
    topX = x + Math.round(Math.sin(i / 30) * 10)
    topY = floor - i
    fillRect(ctx, SHADOW, topX, topY, 3, 1)
  }
  for (let leaf = 0; leaf < 7; leaf++) {
    const angle = (leaf / 7) * Math.PI * 2 + 0.2
    for (let t = 0; t < 26; t++) {
      const px = topX + 1 + Math.cos(angle) * t
      const py = topY + Math.sin(angle) * t * 0.45 + t * t * 0.04
      fillRect(ctx, SHADOW, px, py, 2, 2)
    }
  }
}

function drawBalustrade(ctx: Ctx): void {
  fillRect(ctx, SHADOW, 98, FLOOR_Y - 14, VIEW_WIDTH - 98, 3)
  fillRect(ctx, RIM, 98, FLOOR_Y - 14, VIEW_WIDTH - 98, 1)
  for (let x = 100; x < VIEW_WIDTH; x += 6) {
    fillRect(ctx, SHADOW, x, FLOOR_Y - 11, 3, 11)
    fillEllipse(ctx, x + 1, FLOOR_Y - 6, 2, 2, SHADOW)
  }
  fillRect(ctx, SHADOW, 0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y)
}

function drawHeadstone(ctx: Ctx, x: number, floor: number): void {
  fillEllipse(ctx, x, floor - 1, 18, 3, SHADOW)
  fillRect(ctx, SHADOW, x - 10, floor - 30, 20, 30)
  fillEllipse(ctx, x, floor - 30, 10, 7, SHADOW)
  fillRect(ctx, RIM, x - 10, floor - 30, 1, 28)
  fillRect(ctx, RIM, x - 6, floor - 37, 7, 1)
  fillRect(ctx, RIM, x - 9, floor - 34, 2, 1)
}

function drawTopShade(ctx: Ctx): void {
  for (let y = 0; y < 100; y++) {
    ctx.globalAlpha = 0.75 * (1 - y / 100)
    fillRect(ctx, '#000', 0, y, VIEW_WIDTH, 1)
  }
  ctx.globalAlpha = 1
}
