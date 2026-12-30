import { drawText, fillRect } from '#engine/pixel'
import { TANK } from './layout'

type Ctx = CanvasRenderingContext2D

const PAPER = { x: TANK.left + 12, y: 98, width: 15, height: 21 }

const LINES = [
  { text: 'DO', dx: 4 },
  { text: 'NOT', dx: 2 },
  { text: 'TAP', dx: 2 },
]

export function drawTankNote(ctx: Ctx): void {
  const { x, y, width, height } = PAPER

  fillRect(ctx, 'rgba(4,20,32,.4)', x + 1, y + 1, width, height)
  fillRect(ctx, '#f2f0e8', x, y, width, height)
  fillRect(ctx, '#c8c4b8', x, y + height - 1, width, 1)

  LINES.forEach(({ text, dx }, i) => {
    const inkColor = i === 2 ? '#c02a22' : '#23262e'

    return drawText(ctx, text, x + dx, y + 2 + i * 6, inkColor)
  })

  fillRect(ctx, 'rgba(226,214,160,.85)', x + 5, y - 1, 5, 2)
}
