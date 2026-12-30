import { drawText, fillRect } from '#engine/pixel'
import { denVent } from '../level'

const FLOOR = denVent.y
const OLD_DOOR = { x: denVent.x + 236, width: 20, height: 27 }

export function drawOldDoor(ctx: CanvasRenderingContext2D): void {
  const { x, width, height } = OLD_DOOR

  fillRect(ctx, '#4e5562', x - 2, FLOOR - height - 2, width + 4, height + 2)
  fillRect(ctx, '#584238', x, FLOOR - height, width, height)

  for (let row = 0; row * 5 < height; row++) {
    fillRect(ctx, '#3a2c28', x, FLOOR - height + row * 5, width, 1)

    for (let dx = (row % 2) * 4 + 3; dx < width; dx += 8) {
      fillRect(ctx, '#3a2c28', x + dx, FLOOR - height + row * 5, 1, Math.min(5, height - row * 5))
    }
  }

  fillRect(ctx, '#c8ccd4', x + 2, FLOOR - height - 11, 16, 8)
  drawText(ctx, '404', x + 4, FLOOR - height - 10, '#8a2a2a')
}
