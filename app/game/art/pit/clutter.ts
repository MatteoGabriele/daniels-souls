import { noise } from '#engine/math'
import { drawText, fillRect } from '#engine/pixel'
import { FLOOR, LEFT, SIZE_BOARD, TOP } from './layout'

type Ctx = CanvasRenderingContext2D

const PAPER = ['#d8ccb0', '#c4b898', '#a89c84', '#8ca0b0']

export function drawWallClutter(ctx: Ctx): void {
  drawBoard(ctx)
  drawPoster(ctx, LEFT + 364, 66)
  drawChecklist(ctx, LEFT + 176, 98)
  drawCobwebs(ctx)
}

export function drawFloorClutter(ctx: Ctx): void {
  drawRolls(ctx, LEFT + 352)
  drawPalletTruck(ctx, LEFT + 468)
  drawBroom(ctx, LEFT + 134)
  drawBin(ctx, LEFT + 148)
  drawScraps(ctx)
}

function drawBoard(ctx: Ctx): void {
  const { x, y, width, height } = SIZE_BOARD

  const chainOffsets = [5, width - 7]

  for (const dx of chainOffsets) {
    fillRect(ctx, '#4a4a54', x + dx, TOP, 1, y - TOP)
  }

  fillRect(ctx, '#3c404c', x, y, width, height)
  fillRect(ctx, '#7a808e', x, y, width, 1)
  fillRect(ctx, '#0e0c10', x + 2, y + 9, width - 4, height - 11)
  drawText(ctx, 'SIZE', x + 3, y + 2, '#c8c0ac')
  fillRect(ctx, '#7a4a30', x + width - 3, y + 1, 2, 3)
}

function drawPoster(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#b8a882', x, y, 27, 34)

  for (let row = 0; row < 34; row += 11) {
    fillRect(ctx, '#9c8c6a', x, y + row, 27, 1)
  }

  fillRect(ctx, '#8a4a34', x + 2, y + 3, 23, 17)

  for (const [dx, dy, wide, high] of [
    [11, 7, 5, 4],
    [9, 11, 9, 7],
  ] as const) {
    fillRect(ctx, '#d8c49a', x + dx, y + dy, wide, high)
  }

  drawText(ctx, 'SHIP', x + 6, y + 22, '#4a2a20')
  drawText(ctx, 'LESS', x + 6, y + 28, '#4a2a20')
  fillRect(ctx, '#1e1c24', x + 22, y + 30, 5, 4)
  fillRect(ctx, '#8c7c5c', x + 21, y + 29, 4, 3)

  const tapeOffsets = [0, 24]

  for (const dx of tapeOffsets) {
    fillRect(ctx, '#8a8474', x + dx, y - 1, 4, 2)
  }
}

function drawChecklist(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#6a4a34', x, y, 15, 19)
  fillRect(ctx, '#d0c4a4', x + 1, y + 2, 13, 16)
  fillRect(ctx, '#8a90a0', x + 5, y - 1, 5, 3)

  for (let row = 0; row < 4; row++) {
    fillRect(ctx, '#6a5a48', x + 3, y + 5 + row * 3, 2, 2)
    fillRect(ctx, '#8a7a64', x + 6, y + 6 + row * 3, 4 + noise(row) * 4, 1)
  }
}

function drawCobwebs(ctx: Ctx): void {
  for (const [dx, y, size, side] of [
    [1, TOP, 20, 1],
    [511, TOP, 16, -1],
    [205, 70, 9, -1],
  ] as const) {
    for (let ray = 0; ray < 4; ray++) {
      const angle = 0.12 + ray * 0.44

      for (let step = 0; step < size; step++) {
        fillRect(
          ctx,
          'rgba(190,196,214,.22)',
          LEFT + dx + side * Math.cos(angle) * step,
          y + Math.sin(angle) * step,
          1,
          1,
        )
      }
    }

    const rings = [0.45, 0.8]

    for (const ring of rings) {
      for (let step = 0; step < 18; step++) {
        const angle = 0.12 + (step / 17) * 1.32

        fillRect(
          ctx,
          'rgba(190,196,214,.18)',
          LEFT + dx + side * Math.cos(angle) * size * ring,
          y + Math.sin(angle) * size * ring,
          1,
          1,
        )
      }
    }
  }
}

function drawRolls(ctx: Ctx, x: number): void {
  for (const [dx, height, color] of [
    [0, 30, '#a89c84'],
    [6, 36, '#b8ac90'],
    [12, 27, '#8ca0b0'],
  ] as const) {
    fillRect(ctx, color, x + dx, FLOOR - height, 5, height)
    fillRect(ctx, '#5e5648', x + dx + 4, FLOOR - height, 1, height)
    fillRect(ctx, '#d8ccb0', x + dx, FLOOR - height, 4, 1)
    fillRect(ctx, '#7a3a34', x + dx, FLOOR - height + 9, 5, 2)
  }
}

function drawPalletTruck(ctx: Ctx, x: number): void {
  fillRect(ctx, '#a04a34', x, FLOOR - 5, 30, 3)
  fillRect(ctx, '#c87452', x, FLOOR - 5, 30, 1)
  fillRect(ctx, '#a04a34', x + 27, FLOOR - 14, 6, 12)
  fillRect(ctx, '#74342a', x + 31, FLOOR - 14, 2, 12)

  const wheelOffsets = [3, 28]

  for (const dx of wheelOffsets) {
    fillRect(ctx, '#1c1c24', x + dx, FLOOR - 3, 4, 3)
  }

  for (let step = 0; step < 16; step++) {
    fillRect(ctx, '#7a808e', x + 30 + step * 0.45, FLOOR - 14 - step, 2, 1)
  }

  fillRect(ctx, '#2a2c36', x + 35, FLOOR - 32, 6, 3)
}

function drawBroom(ctx: Ctx, x: number): void {
  for (let step = 0; step < 32; step++) {
    const handleColor = step % 9 ? '#8a6240' : '#6a4a30'

    fillRect(ctx, handleColor, x + step * 0.18, FLOOR - 7 - step, 2, 1)
  }

  fillRect(ctx, '#6a3a30', x - 3, FLOOR - 8, 8, 2)

  for (let dx = 0; dx < 8; dx++) {
    const bristleColor = dx % 2 ? '#c8a858' : '#94783c'
    const bristleLength = dx % 3 ? 6 : 5

    fillRect(ctx, bristleColor, x - 3 + dx, FLOOR - 6, 1, bristleLength)
  }
}

function drawBin(ctx: Ctx, x: number): void {
  for (let row = 0; row < 15; row++) {
    const inset = Math.floor(row / 7)

    const binColor = row % 4 === 3 ? '#4a505e' : '#6a707e'

    fillRect(ctx, binColor, x + inset, FLOOR - 15 + row, 14 - inset * 2, 1)
  }

  fillRect(ctx, '#9aa0ac', x - 1, FLOOR - 16, 16, 1)

  for (const [dx, rise] of [
    [1, 4],
    [5, 6],
    [9, 3],
  ] as const) {
    fillRect(ctx, PAPER[dx % PAPER.length] ?? '#d8ccb0', x + dx, FLOOR - 16 - rise, 5, rise)
  }
}

function drawScraps(ctx: Ctx): void {
  for (let i = 0; i < 44; i++) {
    const x = LEFT + 4 + noise(i * 6.3) * 500
    const wide = 2 + Math.floor(noise(i * 2.9) * 5)

    fillRect(ctx, PAPER[i % PAPER.length] ?? '#d8ccb0', x, FLOOR - 1, wide, 1)

    if (i % 5 === 0) {
      fillRect(ctx, '#e0d6bc', x + 1, FLOOR - 2, Math.max(1, wide - 2), 1)
    }
  }
}
