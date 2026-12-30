import { fillRect } from '#engine/pixel'
import { drawSticker } from '../sticker'
import { LIVING, SIDEBOARD } from './layout'

type Ctx = CanvasRenderingContext2D

const { x, width, top } = SIDEBOARD

export function drawSideboard(ctx: Ctx): void {
  fillRect(ctx, '#5e4230', x, top, width, LIVING.floor - top - 1)
  fillRect(ctx, '#9a7450', x - 1, top, width + 2, 1)

  for (let door = 0; door < 4; door++) {
    fillRect(ctx, '#74523a', x + 1 + door * 16, top + 2, 15, 6)
    fillRect(ctx, '#8a6446', x + 1 + door * 16, top + 2, 15, 1)

    const handleShift = door % 2 ? 2 : 14

    fillRect(ctx, '#d8b478', x + handleShift + door * 16, top + 4, 1, 2)
  }

  const legOffsets = [1, width - 3]

  for (const dx of legOffsets) {
    fillRect(ctx, '#2e2018', x + dx, LIVING.floor - 1, 2, 1)
  }

  drawSticker(ctx, x + 38, top + 4)
  drawRolls(ctx, x + 4)
  drawCoffee(ctx, x + 50)
}

function drawRolls(ctx: Ctx, left: number): void {
  for (const [dx, dy, length] of [
    [0, 2, 15],
    [2, 4, 11],
  ] as const) {
    fillRect(ctx, '#d8ccb0', left + dx, top - dy, length, 2)
    fillRect(ctx, '#a89878', left + dx, top - dy + 1, length, 1)
    fillRect(ctx, '#d8502c', left + dx + 5, top - dy, 1, 2)
  }
}

function drawCoffee(ctx: Ctx, left: number): void {
  fillRect(ctx, '#2a2e38', left, top - 7, 8, 7)
  fillRect(ctx, '#5a6272', left, top - 7, 8, 1)
  fillRect(ctx, '#0e1016', left + 2, top - 5, 4, 4)
  fillRect(ctx, '#7a4a28', left + 2, top - 3, 4, 2)
  fillRect(ctx, '#ff6a3a', left + 7, top - 5, 1, 1)

  const cupOffsets = [-8, -4]

  for (const dx of cupOffsets) {
    const cupColor = dx === -8 ? '#d8602c' : '#e4e0d4'

    fillRect(ctx, cupColor, left + dx, top - 2, 3, 2)
  }
}
