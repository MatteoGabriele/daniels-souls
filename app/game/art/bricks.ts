import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'

export const BRICK = { width: 14, height: 6 }
const STAIN_AREA = 270

export const brickShift = (row: number) => (row % 2) * (BRICK.width / 2)

export function drawBricks(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  fillRect(ctx, '#6c6472', 0, 0, width, height)

  for (let row = 0; row * BRICK.height < height; row++) {
    const y = row * BRICK.height

    fillRect(ctx, '#544c5c', 0, y, width, 1)

    const firstSeam = brickShift(row)

    for (let x = firstSeam; x < width; x += BRICK.width) {
      fillRect(ctx, '#544c5c', x, y, 1, Math.min(BRICK.height, height - y))
    }
  }

  for (let i = 0; i < (width * height) / STAIN_AREA; i++) {
    fillRect(
      ctx,
      '#5e5664',
      noise(i) * width,
      noise(i + 40) * (height - 2),
      3 + Math.round(noise(i + 9) * 7),
      2,
    )
  }
}
