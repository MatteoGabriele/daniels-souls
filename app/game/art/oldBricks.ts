import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

const BRICK = { width: 11, height: 5, shift: 5 }
const TONES = ['#6a5a50', '#5e5048', '#74625a', '#54483f', '#665246']
const MISSING = 0.975

export function drawOldBricks(
  ctx: Ctx,
  left: number,
  top: number,
  width: number,
  height: number,
  seed: number,
): void {
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, width, height)
  ctx.clip()
  fillRect(ctx, '#2c2422', left, top, width, height)

  for (let row = 0; row * BRICK.height < height; row++) {
    for (let col = -1; col * BRICK.width < width; col++) {
      const x = left + col * BRICK.width + (row % 2) * BRICK.shift

      drawBrick(ctx, x, top + row * BRICK.height, noise(row * 41 + col * 7.3 + seed))
    }
  }

  ctx.restore()
}

function drawBrick(ctx: Ctx, x: number, y: number, tone: number): void {
  const isMissing = tone > MISSING

  const brickColor = isMissing ? '#1a1413' : (TONES[Math.floor(tone * TONES.length)] ?? '#5e5048')

  fillRect(ctx, brickColor, x, y, BRICK.width - 1, BRICK.height - 1)

  if (!isMissing) {
    fillRect(ctx, 'rgba(255,240,220,.1)', x, y, BRICK.width - 1, 1)
  }
}
