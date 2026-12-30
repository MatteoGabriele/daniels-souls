import { fillRect } from '#engine/pixel'
import { DESK, FLOOR, SCREEN, SCREENS } from './layout'

type Ctx = CanvasRenderingContext2D

const CUP = { x: 61, y: 146 }

export function drawDesk(ctx: Ctx): void {
  const { left, width, top } = DESK

  fillRect(ctx, '#262c38', left + 3, top + 2, width - 6, FLOOR - top - 2)
  fillRect(ctx, '#4a5160', left + width - 13, top + 2, 11, FLOOR - top - 2)

  const drawerLines = [top + 4, top + 8]

  for (const y of drawerLines) {
    fillRect(ctx, '#98a2b4', left + width - 9, y, 3, 1)
  }

  fillRect(ctx, '#363e4c', left + width - 13, top + 6, 11, 1)
  fillRect(ctx, '#5a6272', left + 1, top + 2, 2, FLOOR - top - 2)
  fillRect(ctx, '#98a2b4', left, top, width, 1)
  fillRect(ctx, '#5c6474', left, top + 1, width, 1)

  for (const { x, y } of SCREENS) {
    drawScreenCase(ctx, x, y)
  }

  fillRect(ctx, '#c8ccd4', left + 14, top - 1, 10, 1)
  fillRect(ctx, '#e8ecf0', left + 26, top - 1, 1, 1)
  drawPencilCup(ctx)
}

function drawScreenCase(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#20232c', x, y, SCREEN.width, SCREEN.height)
  fillRect(ctx, '#4a5060', x, y, SCREEN.width, 1)

  fillRect(
    ctx,
    '#20232c',
    x + SCREEN.width / 2 - 1,
    y + SCREEN.height,
    2,
    DESK.top - y - SCREEN.height,
  )
}

function drawPencilCup(ctx: Ctx): void {
  const { x, y } = CUP

  fillRect(ctx, '#aab2c0', x, y - 3, 1, 3)
  fillRect(ctx, '#aab2c0', x + 3, y - 2, 1, 2)
  drawFlag(ctx, x + 1, y - 4, '#109a50', '#e02838')
  drawFlag(ctx, x + 4, y - 2, '#18a868', '#ff9030')
  fillRect(ctx, '#7a8498', x, y, 4, 3)
  fillRect(ctx, '#a4aec0', x, y, 4, 1)
}

function drawFlag(ctx: Ctx, x: number, y: number, first: string, last: string): void {
  for (const [dx, color] of [
    [0, first],
    [1, '#f4f4ee'],
    [2, last],
  ] as const) {
    fillRect(ctx, color, x + dx, y, 1, 2)
  }
}

export function drawChair(ctx: Ctx, x: number): void {
  fillRect(ctx, '#5a6680', x, 146, 2, 8)
  fillRect(ctx, '#8290ac', x, 146, 1, 8)
  fillRect(ctx, '#8290ac', x, 153, 10, 1)
  fillRect(ctx, '#5a6680', x, 154, 10, 1)
  fillRect(ctx, '#2a2f3a', x + 5, 155, 1, 2)
  fillRect(ctx, '#2a2f3a', x + 1, 157, 9, 1)

  const wheelOffsets = [1, 8]

  for (const dx of wheelOffsets) {
    fillRect(ctx, '#14171d', x + dx, 158, 2, 2)
  }
}
