import { noise } from '#engine/math'
import { drawText, fillEllipse, fillRect } from '#engine/pixel'
import { denVent } from '../level'

type Ctx = CanvasRenderingContext2D

const X = denVent.x + 152
const Y = denVent.y
const WIDTH = 62
const ROOF = Y - 52

export function drawTikiBar(ctx: Ctx): void {
  drawBackShelf(ctx)

  const postOffsets = [1, WIDTH - 4]

  for (const dx of postOffsets) {
    fillRect(ctx, '#9a7040', X + dx, ROOF + 8, 3, 44)

    for (let dy = 14; dy < 44; dy += 7) {
      fillRect(ctx, '#6a4828', X + dx, ROOF + dy, 3, 1)
    }
  }

  drawCounter(ctx)
  drawRoof(ctx)
  drawGarland(ctx)
  drawLeftovers(ctx)
  drawStools(ctx)
  drawWeb(ctx, X + 4, ROOF + 12, 1)
  drawWeb(ctx, X + WIDTH - 5, ROOF + 12, -1)
  drawWeb(ctx, X + WIDTH + 1, Y - 17, 1)
}

function drawWeb(ctx: Ctx, x: number, y: number, side: number): void {
  for (let step = 0; step < 11; step++) {
    fillRect(ctx, '#a8a0a0', x + side * step, y, 1, 1)
    fillRect(ctx, '#a8a0a0', x, y + step, 1, 1)

    if (step < 8) {
      fillRect(ctx, '#a8a0a0', x + side * step, y + step, 1, 1)
    }

    if (step <= 6) {
      fillRect(ctx, '#8a8284', x + side * step, y + 6 - step + Math.floor(step / 3), 1, 1)
    }
  }
}

function drawGarland(ctx: Ctx): void {
  const flowers = ['#f08ab0', '#f0d060', '#f07a5a', '#f4e8cc']

  for (let dx = 0; dx < WIDTH + 4; dx += 3) {
    fillRect(ctx, flowers[(dx / 3) % 4] ?? '#f08ab0', X - 2 + dx, ROOF + 11 + (dx % 2), 2, 2)
  }
}

function drawRoof(ctx: Ctx): void {
  for (let row = 0; row < 12; row++) {
    const inset = Math.max(-5, 5 - row)

    const roofColor = row % 4 === 3 ? '#8a6a34' : '#c09a50'

    fillRect(ctx, roofColor, X + inset, ROOF + row, WIDTH - inset * 2, 1)
  }

  for (let dx = -5; dx < WIDTH + 5; dx++) {
    const long = Math.floor(noise(dx + 90) * 6)

    if (dx > 38 && dx < 46) {
      continue
    }

    const strawColor = noise(dx) > 0.5 ? '#a88040' : '#d0aa60'

    fillRect(ctx, strawColor, X + dx, ROOF + 12, 1, long)
  }
}

function drawBackShelf(ctx: Ctx): void {
  fillRect(ctx, '#2a1e1c', X + 4, ROOF + 10, WIDTH - 8, 34)
  fillRect(ctx, '#6a4828', X + 6, Y - 27, WIDTH - 12, 1)

  const bottles = ['#3a8a5a', '#a85a2a', '#c8c0a0', '#2a6a8a', '#8a2a3a', '#d8a83a', '#5a8a3a']

  bottles.forEach((color, i) => {
    if (i === 3) {
      return
    }

    const left = X + 9 + i * 6

    fillRect(ctx, color, left, Y - 32, 3, 5)
    fillRect(ctx, color, left + 1, Y - 34, 1, 2)
  })

  fillRect(ctx, '#2a6a8a', X + 25, Y - 29, 5, 2)
}

function drawCounter(ctx: Ctx): void {
  for (let dx = 0; dx < WIDTH; dx++) {
    const slat = dx % 5
    const woodColor = slat === 1 ? '#c89a58' : '#a87c44'
    const slatColor = slat === 0 ? '#5a3e22' : woodColor

    fillRect(ctx, slatColor, X + dx, Y - 17, 1, 17)
  }

  fillRect(ctx, '#6a4828', X, Y - 5, WIDTH, 1)
  fillRect(ctx, '#d8ac68', X - 3, Y - 19, WIDTH + 6, 1)
  fillRect(ctx, '#8a6236', X - 3, Y - 18, WIDTH + 6, 1)
  fillRect(ctx, '#8a6236', X + 6, Y - 16, 49, 15)
  fillRect(ctx, '#1e2a26', X + 7, Y - 15, 47, 13)
  drawText(ctx, 'BRB', X + 9, Y - 14, '#e8ece0')
  drawText(ctx, 'NPM INSTALL', X + 9, Y - 8, '#e8ece0')
}

function drawLeftovers(ctx: Ctx): void {
  const top = Y - 19

  fillRect(ctx, '#f8e8a8', X + 1, top - 5, 4, 4)
  fillRect(ctx, '#fffdf0', X + 1, top - 6, 4, 1)
  fillRect(ctx, '#e8e0d0', X + 2, top - 1, 2, 1)
  fillRect(ctx, '#e83a4a', X + 4, top - 8, 2, 2)
  fillRect(ctx, '#58c060', X + 1, top - 9, 1, 3)
  fillEllipse(ctx, X + 18, top - 2, 3, 1, '#5a3a24')
  fillRect(ctx, '#e8dcc8', X + 16, top - 3, 5, 1)
  fillRect(ctx, '#e87a9a', X + 19, top - 7, 1, 4)
  fillRect(ctx, '#8aa4a8', X + 27, top - 2, 5, 2)
  fillRect(ctx, '#d8743a', X + 36, top - 1, 4, 1)
  fillRect(ctx, '#d8b040', X + 47, top - 2, 4, 2)
}

function drawStools(ctx: Ctx): void {
  const seat = X + 68

  fillRect(ctx, '#a87c44', seat, Y - 2, 2, 2)
  fillRect(ctx, '#a87c44', seat, Y - 8, 2, 2)

  const seatRows = [-7, -2]

  for (const dy of seatRows) {
    fillRect(ctx, '#7a5630', seat + 2, Y + dy, 9, 1)
  }

  fillRect(ctx, '#c84a5a', seat - 2, Y - 9, 2, 9)
}
