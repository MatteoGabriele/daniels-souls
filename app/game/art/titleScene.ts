import { context2d, fillRect } from '#engine/pixel'
import { VIEW_HEIGHT, VIEW_WIDTH } from '../constants'
import { bakeCoast, bakeSky, HORIZON, SEA } from './backdrop'

type Ctx = CanvasRenderingContext2D

const CENTER = VIEW_WIDTH / 2
const SUN_SHIFT = 76
const COAST_SHIFT = 91
const SHADOW = '#050207'
const GLINT_HALF_WIDTH = 40
const FLOOR_Y = 170

export function drawTitleScene(canvas: HTMLCanvasElement): void {
  canvas.width = VIEW_WIDTH
  canvas.height = VIEW_HEIGHT

  const ctx = context2d(canvas)
  const sky = bakeSky()

  ctx.drawImage(sky, -SUN_SHIFT, 0)

  ctx.drawImage(
    sky,
    0,
    0,
    SUN_SHIFT,
    VIEW_HEIGHT,
    VIEW_WIDTH - SUN_SHIFT,
    0,
    SUN_SHIFT,
    VIEW_HEIGHT,
  )

  fillRect(
    ctx,
    SEA.body,
    CENTER - GLINT_HALF_WIDTH,
    HORIZON + 2,
    GLINT_HALF_WIDTH * 2,
    VIEW_HEIGHT - HORIZON - 2,
  )

  ctx.drawImage(bakeCoast(), COAST_SHIFT, 0, VIEW_WIDTH, VIEW_HEIGHT, 0, 0, VIEW_WIDTH, VIEW_HEIGHT)
  fillRect(ctx, SHADOW, 0, FLOOR_Y, VIEW_WIDTH, VIEW_HEIGHT - FLOOR_Y)
  drawTopShade(ctx)
}

function drawTopShade(ctx: Ctx): void {
  for (let y = 0; y < 100; y++) {
    ctx.globalAlpha = 0.75 * (1 - y / 100)
    fillRect(ctx, '#000', 0, y, VIEW_WIDTH, 1)
  }

  ctx.globalAlpha = 1
}
