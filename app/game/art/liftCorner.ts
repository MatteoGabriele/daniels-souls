import { fillRect } from '#engine/pixel'
import { TILE } from '../constants'
import { jamesSpot, liftSpot, SERVICE } from '../level'
import type { World } from '../world'
import { createCanvas } from './backdrop'
import { drawKitchenFront } from './giantKitchen'
import { drawKitchenLife } from './giantKitchen/life'

type Ctx = CanvasRenderingContext2D

const FLOOR = liftSpot.y
const RUG = { left: liftSpot.x - 20, width: 40 }

const SHADE = {
  left: jamesSpot.x + 24,
  full: jamesSpot.x + 58,
  right: (SERVICE.right + 1) * TILE,
  top: 2 * TILE,
  bottom: FLOOR - 82,
}

const GLOOM = 0.34
const LEVELS = 10
const BLACK = '5,3,9'
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

let shade: HTMLCanvasElement | undefined

export function drawLiftCorner(ctx: Ctx, world: World): void {
  shade ??= bakeShade()
  ctx.drawImage(shade, SHADE.left, SHADE.top)
  drawRug(ctx)
  drawKitchenLife(ctx, world.james.clock)
  drawKitchenFront(ctx)
}

function drawRug(ctx: Ctx): void {
  const { left, width } = RUG

  fillRect(ctx, '#7a3428', left, FLOOR, width, 2)

  for (let x = left + 3; x < left + width - 3; x += 6) {
    fillRect(ctx, '#d8b070', x, FLOOR, 3, 1)
  }

  const fringeColumns = [left - 1, left + width]

  for (const x of fringeColumns) {
    fillRect(ctx, '#d8c49a', x, FLOOR, 1, 2)
  }
}

function bakeShade(): HTMLCanvasElement {
  const width = SHADE.right - SHADE.left
  const height = SHADE.bottom - SHADE.top
  const [canvas, ctx] = createCanvas(width, height)

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const dither = (BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5
      const share = Math.min(1, x / (SHADE.full - SHADE.left)) * GLOOM * (1 - y / height)
      const alpha = Math.max(0, Math.min(1, Math.round(share * LEVELS + dither * 0.9) / LEVELS))

      if (alpha > 0) {
        fillRect(ctx, `rgba(${BLACK},${alpha})`, x, y, 1, 1)
      }
    }
  }

  return canvas
}
