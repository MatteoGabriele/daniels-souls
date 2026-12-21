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
  drawVilla(ctx)
  drawPalm(ctx, 284, FLOOR_Y)
  drawBalustrade(ctx)
  drawHeadstone(ctx, 204, FLOOR_Y + 10)
  addGlow(ctx, 'rgba(242,182,50,.6)', 204, 128, 14)
  fillRect(ctx, '#fff6c8', 203, 127, 2, 2)
  drawTopShade(ctx)
}

function drawVilla(ctx: Ctx): void {
  fillRect(ctx, SHADOW, 0, 64, 98, VIEW_HEIGHT - 64)
  fillRect(ctx, RIM, 0, 64, 102, 2)
  fillRect(ctx, '#2a0c0c', 0, 66, 100, 1)
  fillRect(ctx, '#2a0c0c', 97, 66, 1, VIEW_HEIGHT - 66)
  for (const x of [16, 56]) drawArch(ctx, x, 92)
  for (let i = 0; i < 14; i++) fillEllipse(ctx, 6 + i * 7, 68 + (i % 3), 3, 2, i % 2 ? '#2a0a1c' : '#3a0e26')
}

function drawArch(ctx: Ctx, x: number, top: number): void {
  fillRect(ctx, '#1a0a08', x, top + 4, 18, 32)
  fillEllipse(ctx, x + 9, top + 5, 9, 5, '#1a0a08')
  fillRect(ctx, '#3a1c10', x + 3, top + 8, 12, 26)
  fillRect(ctx, '#5a2c14', x + 6, top + 14, 6, 14)
  fillRect(ctx, '#1a0a08', x + 8, top + 8, 2, 26)
  addGlow(ctx, 'rgba(255,150,60,.25)', x + 9, top + 20, 20)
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
