import { VIEW_HEIGHT, VIEW_WIDTH } from '../constants'
import { addGlow, context2d, fillEllipse, fillRect } from '../pixel'
import { bakeCoast, bakeSky } from './backdrop'

type Ctx = CanvasRenderingContext2D

const CENTER = VIEW_WIDTH / 2
const SUN_SHIFT = 76
const COAST_SHIFT = 91
const SHADOW = '#050207'
const RIM = '#4a1612'
const FLOOR_Y = 170

export function drawTitleScene(canvas: HTMLCanvasElement): void {
  canvas.width = VIEW_WIDTH
  canvas.height = VIEW_HEIGHT
  const ctx = context2d(canvas)
  const sky = bakeSky()
  ctx.drawImage(sky, -SUN_SHIFT, 0)
  ctx.drawImage(sky, 0, 0, SUN_SHIFT, VIEW_HEIGHT, VIEW_WIDTH - SUN_SHIFT, 0, SUN_SHIFT, VIEW_HEIGHT)
  ctx.drawImage(bakeCoast(), COAST_SHIFT, 0, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  fillRect(ctx, SHADOW, 0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y)
  drawHeadstone(ctx, CENTER, FLOOR_Y + 2)
  addGlow(ctx, 'rgba(242,182,50,.6)', CENTER, 124, 14)
  fillRect(ctx, '#fff6c8', CENTER - 1, 123, 2, 2)
  drawTopShade(ctx)
}

function drawHeadstone(ctx: Ctx, x: number, floor: number): void {
  fillEllipse(ctx, x, floor - 1, 18, 3, SHADOW)
  fillRect(ctx, SHADOW, x - 10, floor - 30, 20, 30)
  fillEllipse(ctx, x, floor - 30, 10, 7, SHADOW)
  fillRect(ctx, RIM, x - 10, floor - 30, 1, 28)
  fillRect(ctx, RIM, x - 6, floor - 37, 7, 1)
}

function drawTopShade(ctx: Ctx): void {
  for (let y = 0; y < 100; y++) {
    ctx.globalAlpha = 0.75 * (1 - y / 100)
    fillRect(ctx, '#000', 0, y, VIEW_WIDTH, 1)
  }
  ctx.globalAlpha = 1
}
