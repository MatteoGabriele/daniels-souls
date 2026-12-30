import { fillRect } from '#engine/pixel'
import { FLOOR, RACK } from './layout'

type Ctx = CanvasRenderingContext2D

const BEER = { glass: '#a05c26', shade: '#6a3c1a', cap: '#f0dc98' }

function drawBeerCrate(ctx: Ctx, x: number): void {
  const top = FLOOR - 5

  const neckOffsets = [1, 3, 5, 9]

  for (const dx of neckOffsets) {
    fillRect(ctx, BEER.glass, x + dx, top - 3, 1, 3)
    fillRect(ctx, BEER.cap, x + dx, top - 4, 1, 1)
    fillRect(ctx, BEER.shade, x + dx + 1, top - 1, 1, 1)
  }

  fillRect(ctx, '#2e6a4a', x, top, 11, 5)
  fillRect(ctx, '#68b088', x, top, 11, 1)
  fillRect(ctx, '#4a9068', x, top + 2, 11, 1)

  const bottleColumns = [2, 5, 8]

  for (const dx of bottleColumns) {
    const bottleRows = [1, 3]

    for (const dy of bottleRows) {
      fillRect(ctx, BEER.shade, x + dx, top + dy, 1, 1)
    }
  }
}

export function drawCornerProps(ctx: Ctx): void {
  drawRack(ctx)
  drawBeerCrate(ctx, 6)
}

function drawRack(ctx: Ctx): void {
  const { left, width, top } = RACK

  fillRect(ctx, '#5a6374', left, top, width, FLOOR - top)
  fillRect(ctx, '#8a94a8', left, top, width, 1)
  fillRect(ctx, '#12151b', left + 2, top + 2, width - 4, FLOOR - top - 4)

  for (let y = top + 3; y < FLOOR - 4; y += 4) {
    fillRect(ctx, '#3a4250', left + 2, y, width - 4, 3)
    fillRect(ctx, '#566072', left + 2, y, width - 4, 1)
  }

  fillRect(ctx, '#a8503c', left + 1, top - 2, width - 2, 2)
  fillRect(ctx, '#d0735a', left + 1, top - 2, width - 2, 1)
}
