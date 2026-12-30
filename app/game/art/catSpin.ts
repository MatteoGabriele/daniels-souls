import { drawSprite } from '#engine/pixel'
import type { Cat } from '../cat'
import { catColors } from './cat'
import { SPIN_VIEWS } from './catSpinViews'

const SEAT_HEIGHT = 10
const HALF_WIDTH = 5

export function drawSpinningCat(
  ctx: CanvasRenderingContext2D,
  cat: Cat,
  turn: number,
  clock: number,
): void {
  const view = SPIN_VIEWS[Math.round(turn * SPIN_VIEWS.length) % SPIN_VIEWS.length]

  if (!view) {
    return
  }

  drawSprite(
    ctx,
    view.rows,
    catColors(cat, clock),
    Math.round(cat.x) - HALF_WIDTH,
    Math.round(cat.y) - SEAT_HEIGHT,
    view.flip,
  )
}
