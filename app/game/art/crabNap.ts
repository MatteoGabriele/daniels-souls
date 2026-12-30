import { drawText, fillRect } from '#engine/pixel'
import { napShare } from '../crabNap'
import type { Enemy } from '../entities'

type Ctx = CanvasRenderingContext2D

const LABEL = 'CARGO CLEAN'
const LETTER = 4
const BAR = { width: 40, height: 4, above: 62 }
const SNORE_TIME = 1.2

export function drawCleanBar(ctx: Ctx, enemy: Enemy): void {
  const left = Math.round(enemy.x) - BAR.width / 2
  const top = Math.round(enemy.y) - BAR.above

  drawText(ctx, LABEL, left + (BAR.width - LABEL.length * LETTER + 1) / 2, top - 7, '#ffe2c0')
  fillRect(ctx, '#140c10', left - 1, top - 1, BAR.width + 2, BAR.height + 2)
  fillRect(ctx, '#4a2a20', left, top, BAR.width, BAR.height)
  fillRect(ctx, '#ff8a3a', left, top, Math.round(BAR.width * napShare(enemy)), BAR.height)
  fillRect(ctx, '#ffc890', left, top, Math.round(BAR.width * napShare(enemy)), 1)
}

export function drawSnore(ctx: Ctx, { x, y, animTime }: Enemy): void {
  const lags = [0, 0.5]

  for (const lag of lags) {
    const share = (animTime / SNORE_TIME + lag) % 1

    drawText(
      ctx,
      'Z',
      x + 24 + share * 9,
      y - 36 - share * 16,
      `rgba(224,250,255,${Math.sin(share * Math.PI).toFixed(2)})`,
    )
  }
}
