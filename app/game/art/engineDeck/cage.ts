import { drawText, fillRect } from '#engine/pixel'
import { CAGE } from '../serviceLayout'
import { drawPlate } from './plating'

type Ctx = CanvasRenderingContext2D

const MESH = 7
const FRAME = '#75838e'

export function drawCage(ctx: Ctx): void {
  const { left, right, top, bottom } = CAGE
  const width = right - left
  const middle = left + width / 2

  ctx.clearRect(left, top, width, bottom - top)

  for (let y = top; y < bottom; y++) {
    for (let x = 0; x < width; x++) {
      if ((x + y) % MESH === 0 || (x - y + MESH * 30) % MESH === 0) {
        fillRect(ctx, 'rgba(120,140,155,.4)', left + x, y, 1, 1)
      }
    }
  }

  const posts = [left - 3, middle - 1, right]

  for (const x of posts) {
    drawPlate(ctx, x, top - 2, 3, bottom - top + 2, FRAME)
  }

  drawPlate(ctx, left - 3, 118, width + 6, 2, FRAME)
  drawPlate(ctx, left - 3, top - 13, width + 6, 11, '#3a444c')

  for (let x = 0; x < width + 4; x++) {
    if ((x + 1) % 6 < 3) {
      fillRect(ctx, '#c89a2a', left - 2 + x, top - 3, 1, 1)
    }
  }

  drawText(ctx, 'MAINTAINERS ONLY', left, top - 10, '#ffdc80')
  drawPadlock(ctx, middle, 122)
}

function drawPadlock(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#9aa0ac', x - 1, y, 3, 1)

  const shackleSides = [-2, 2]

  for (const dx of shackleSides) {
    fillRect(ctx, '#9aa0ac', x + dx, y + 1, 1, 2)
  }

  fillRect(ctx, '#d89a34', x - 2, y + 3, 5, 4)
  fillRect(ctx, '#ffd070', x - 2, y + 3, 5, 1)
  fillRect(ctx, '#3a2a14', x, y + 5, 1, 1)
}
