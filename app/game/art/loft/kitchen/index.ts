import { fillRect, mixColor } from '#engine/pixel'
import { DUCT } from '../layout'
import { BEER, BURNER, COUNTER, FLOOR, HOOD } from './layout'
import { drawPantry } from './pantry'

type Ctx = CanvasRenderingContext2D

export function drawKitchen(ctx: Ctx): void {
  drawHose(ctx)
  drawPans(ctx)
  drawCounter(ctx)
  drawFood(ctx)
  drawBurner(ctx)
  drawPantry(ctx)
  drawBeer(ctx)
}

function drawHose(ctx: Ctx): void {
  const from = DUCT.y + DUCT.height - 2

  const swayAt = (y: number) =>
    HOOD.x + Math.round(Math.sin(((y - from) / (HOOD.y - from)) * Math.PI) * 5)

  for (let y = from; y < HOOD.y; y++) {
    const left = swayAt(y) - 3

    fillRect(ctx, 'rgba(4,8,16,.4)', left + 7, y, 2, 1)

    const hoseColor = y % 3 ? '#a8b0b8' : '#6a747e'

    fillRect(ctx, hoseColor, left, y, 7, 1)

    const lightColor = y % 3 ? '#e0e6ea' : '#8a949e'

    fillRect(ctx, lightColor, left + 1, y, 2, 1)
  }

  for (const [dx, dy, width] of [
    [-5, 0, 11],
    [-4, 3, 9],
  ] as const) {
    fillRect(ctx, '#c8ccd0', HOOD.x + dx, from + dy, width, 2)
  }

  for (let row = 0; row < 5; row++) {
    fillRect(
      ctx,
      mixColor('#c07a4c', '#7a4428', row / 4),
      HOOD.x - 4 - row,
      HOOD.y + row,
      9 + row * 2,
      1,
    )
  }
}

function drawPans(ctx: Ctx): void {
  const { x } = COUNTER

  fillRect(ctx, '#8a949e', x + 26, 127, 27, 1)

  const hookOffsets = [27, 51]

  for (const dx of hookOffsets) {
    fillRect(ctx, '#4a5460', x + dx, 126, 1, 1)
  }

  fillRect(ctx, '#2a2e36', x + 31, 128, 1, 4)
  fillRect(ctx, '#2a2e36', x + 28, 132, 7, 5)
  fillRect(ctx, '#4a525e', x + 29, 132, 5, 1)
  fillRect(ctx, '#c0c8d0', x + 39, 128, 1, 6)
  fillRect(ctx, '#c0c8d0', x + 38, 134, 3, 2)
  fillRect(ctx, '#c84a3a', x + 45, 129, 5, 4)
  fillRect(ctx, '#e87a64', x + 45, 129, 5, 1)
  fillRect(ctx, '#c84a3a', x + 50, 130, 1, 2)
}

function drawCounter(ctx: Ctx): void {
  const { x, width, top } = COUNTER

  fillRect(ctx, 'rgba(6,6,12,.55)', x + 4, top + 2, width - 8, FLOOR - top - 2)

  for (const [dx, color] of [
    [2, '#8a6440'],
    [width - 17, '#74808c'],
  ] as const) {
    fillRect(ctx, color, x + dx, top + 2, 15, FLOOR - top - 2)
    fillRect(ctx, mixColor(color, '#ffffff', 0.25), x + dx, top + 2, 15, 1)

    const drawerRows = [5, 9]

    for (const dy of drawerRows) {
      fillRect(ctx, mixColor(color, '#000000', 0.45), x + dx, top + dy, 15, 1)
    }
  }

  fillRect(ctx, '#3a6ab0', x + 22, top + 4, 8, FLOOR - top - 4)
  fillRect(ctx, '#6a9ad8', x + 22, top + 4, 8, 1)
  fillRect(ctx, '#e8eef2', x + 24, top + 2, 3, 2)
  fillRect(ctx, '#e8eef2', x + 24, top + 7, 4, 2)
  fillRect(ctx, '#a8784c', x - 1, top, width + 1, 1)
  fillRect(ctx, '#6e4e36', x - 1, top + 1, width + 1, 1)
}

function drawFood(ctx: Ctx): void {
  const { x, top } = COUNTER

  fillRect(ctx, '#2f6a3c', x + 3, top - 8, 3, 8)
  fillRect(ctx, '#2f6a3c', x + 4, top - 10, 1, 2)
  fillRect(ctx, '#e8d8a0', x + 3, top - 5, 3, 2)
  fillRect(ctx, '#3a72c0', x + 7, top - 7, 4, 7)
  fillRect(ctx, '#f0d070', x + 8, top - 5, 2, 3)
  fillRect(ctx, '#c89a64', x + 29, top - 1, 13, 1)

  const tomatoOffsets = [30, 34]

  for (const dx of tomatoOffsets) {
    fillRect(ctx, '#d8382c', x + dx, top - 4, 3, 3)
    fillRect(ctx, '#ff8a70', x + dx, top - 4, 1, 1)
    fillRect(ctx, '#4a9a50', x + dx + 1, top - 5, 1, 1)
  }

  fillRect(ctx, '#f4ecd0', x + 38, top - 3, 4, 2)
  fillRect(ctx, '#e8b050', x + 45, top - 4, 7, 4)
  fillRect(ctx, '#f8d890', x + 46, top - 5, 5, 1)

  const breadOffsets = [46, 49]

  for (const dx of breadOffsets) {
    fillRect(ctx, '#a8702c', x + dx, top - 4, 1, 2)
  }
}

function drawBurner(ctx: Ctx): void {
  const { x, top } = BURNER

  fillRect(ctx, '#5a6470', x, top + 2, 11, 2)
  fillRect(ctx, '#8a96a2', x, top + 2, 11, 1)
  fillRect(ctx, '#d8443c', x + 9, top + 3, 1, 1)

  const postOffsets = [1, 9]

  for (const dx of postOffsets) {
    fillRect(ctx, '#2a3038', x + dx, top, 1, 2)
  }

  fillRect(ctx, '#2a3038', x + 1, top - 1, 9, 1)
  fillRect(ctx, '#9aa6b2', x + 1, top - 7, 9, 6)
  fillRect(ctx, '#d0dae2', x + 2, top - 7, 2, 5)
  fillRect(ctx, '#5a6672', x + 1, top - 2, 9, 1)
  fillRect(ctx, '#c8d2da', x, top - 8, 11, 1)

  const gripOffsets = [-1, 10]

  for (const dx of gripOffsets) {
    fillRect(ctx, '#2a3038', x + dx, top - 6, 2, 1)
  }
}

function drawBeer(ctx: Ctx): void {
  for (const [dx, bottom, color] of [
    [0, FLOOR, '#2f7a52'],
    [1, FLOOR - 9, '#a83a30'],
    [15, FLOOR, '#a83a30'],
  ] as const) {
    const x = BEER.x + dx
    const top = bottom - 7

    if (bottom !== FLOOR || dx) {
      for (let bottle = 0; bottle < 4; bottle++) {
        fillRect(ctx, '#6a4220', x + 1 + bottle * 3, top - 2, 2, 2)

        const labelColor = bottle % 2 ? '#e8d8a0' : '#c8a040'

        fillRect(ctx, labelColor, x + 1 + bottle * 3, top - 3, 2, 1)
      }
    }

    fillRect(ctx, color, x, top, 13, 7)
    fillRect(ctx, mixColor(color, '#ffffff', 0.3), x, top, 13, 1)
    fillRect(ctx, mixColor(color, '#000000', 0.5), x + 4, top + 2, 5, 1)

    fillRect(ctx, mixColor(color, '#000000', 0.3), x, top + 4, 13, 1)
  }
}
