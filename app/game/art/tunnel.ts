import { seededRandom } from '#engine/math'
import { fillRect, mixColor } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { CAVE_END_COL, CAVE_MOUTH_COL } from '../level'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const ROOF = 5 * TILE
const LEFT = CAVE_END_COL * TILE - 8
const RIGHT = CAVE_MOUTH_COL * TILE - 14
const WARM = { body: '#2e1c1e', seam: '#1a0f13', light: '#4a3030' }
const COLD = { body: '#2c2a3c', seam: '#171622', light: '#4c4a62' }
const WOOD = { body: '#5a4030', light: '#7e5c42', dark: '#2e2018' }
const BLOCK = { width: 22, height: 13 }

export const TUNNEL_FRAMES = [4200, 4256, 4312]

export function drawTunnel(ctx: Ctx): void {
  drawRock(ctx)

  for (const x of TUNNEL_FRAMES) {
    drawFrame(ctx, x)
  }
}

function drawRock(ctx: Ctx): void {
  const random = seededRandom(83)

  const tone = (x: number, part: keyof typeof WARM) =>
    mixColor(WARM[part], COLD[part], Math.max(0, Math.min(1, (x - LEFT) / (RIGHT - LEFT))) ** 1.5)

  for (let x = LEFT; x < RIGHT; x++) {
    fillRect(ctx, tone(x, 'body'), x, ROOF, 1, FLOOR - ROOF)
  }

  for (let y = ROOF, row = 0; y < FLOOR; y += BLOCK.height, row++) {
    for (let x = LEFT - (row % 2) * 11; x < RIGHT; x += BLOCK.width) {
      const left = Math.max(LEFT, x + Math.floor(random() * 6))
      const top = y + Math.floor(random() * 4)
      const width = Math.min(RIGHT - left, 9 + Math.floor(random() * 9))

      if (width <= 0 || top + 8 >= FLOOR) {
        continue
      }

      fillRect(ctx, tone(x, 'light'), left, top, width, 1)
      fillRect(ctx, tone(x, 'light'), left, top, 1, 5)
      fillRect(ctx, tone(x, 'seam'), left + 2, top + 8, width, 1)
      fillRect(ctx, tone(x, 'seam'), left + width - 1, top + 2, 1, 6)
    }
  }
}

function drawFrame(ctx: Ctx, x: number): void {
  const left = x - 15

  const posts = [left, left + 26]

  for (const post of posts) {
    fillRect(ctx, WOOD.body, post, ROOF, 5, FLOOR - ROOF)
    fillRect(ctx, WOOD.light, post, ROOF, 1, FLOOR - ROOF)
    fillRect(ctx, WOOD.dark, post + 4, ROOF, 1, FLOOR - ROOF)
  }

  fillRect(ctx, WOOD.body, left - 4, ROOF, 39, 6)
  fillRect(ctx, WOOD.light, left - 4, ROOF, 39, 1)
  fillRect(ctx, WOOD.dark, left - 4, ROOF + 5, 39, 1)
}
