import { darker, lighter } from '#engine/materials'
import { noise } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import { COLORS, CUPBOARD, FLOOR, STOVE } from './layout'
import { drawBall, drawBoard, drawJar } from './shapes'

type Ctx = CanvasRenderingContext2D

const { wood, steel, cream } = COLORS
const { left: LEFT, right: RIGHT, shelf: SHELF } = CUPBOARD
const LIFT_TOP = FLOOR - 38
const PAPER = '#d8c8a0'

const TOWEL_FOLDS = [0.05, 0.12, 0.32, 0.02, 0.1, 0.36, 0.08, 0.2]

export function drawStoredThings(ctx: Ctx): void {
  drawBowls(ctx, LEFT + 12)
  drawPackageJar(ctx, LEFT + 23)
  drawCookbooks(ctx, LEFT + 37)
  drawTin(ctx, RIGHT - 13, SHELF, '#b8483a')
  drawRollingPin(ctx, LEFT + 4)
  drawMatchbox(ctx, LEFT + 11)
  drawTwine(ctx, RIGHT - 15)
  drawTeaTowel(ctx, RIGHT - 9)
}

export function drawFloorThings(ctx: Ctx): void {
  drawOnion(ctx, STOVE.left - 8, 6, '#b87a3c')
  drawGarlic(ctx, STOVE.left + 3)
  drawOnion(ctx, LEFT + 9, 5, '#8a4660')
}

function drawBowls(ctx: Ctx, x: number): void {
  const bowlColors = ['#5a8a9a', '#d9cba6', '#a8543c']

  for (const [i, color] of bowlColors.entries()) {
    const wide = 8 - i
    const bottom = SHELF - i * 4

    for (let row = 0; row < 5; row++) {
      const half = Math.round(wide * (0.55 + 0.45 * Math.sqrt(row / 4)))

      fillRect(ctx, darker(color, 0.1), x - half, bottom - row - 1, half * 2 + 1, 1)
      fillRect(ctx, lighter(color, 0.25), x - half + 1, bottom - row - 1, 2, 1)
      fillRect(ctx, darker(color, 0.42), x + half - 2, bottom - row - 1, 3, 1)
    }

    fillRect(ctx, lighter(color, 0.4), x - wide, bottom - 5, wide * 2 + 1, 1)
    fillRect(ctx, darker(color, 0.5), x - wide + 3, bottom - 3, wide * 2 - 5, 1)
  }
}

function drawPackageJar(ctx: Ctx, x: number): void {
  drawJar(ctx, '#7f98a0', x, SHELF, 12, 12)
  fillRect(ctx, '#2c3c42', x + 2, SHELF - 10, 8, 9)

  for (const [dx, dy] of [
    [2, 4],
    [6, 4],
    [4, 7],
    [7, 8],
  ] as const) {
    fillRect(ctx, '#0c5a3c', x + dx, SHELF - dy, 4, 3)
    fillRect(ctx, '#7af0b4', x + dx + 1, SHELF - dy + 1, 1, 1)
  }

  fillRect(ctx, 'rgba(230,250,255,.45)', x + 2, SHELF - 10, 1, 8)
  drawBoard(ctx, darker(wood, 0.05), x, SHELF - 15, 12, 3)
}

function drawCookbooks(ctx: Ctx, x: number): void {
  for (const [i, [color, wide]] of (
    [
      ['#3f6e8a', 12],
      ['#c89a3a', 11],
      ['#a8443a', 12],
    ] as const
  ).entries()) {
    const left = x + (i % 2)
    const top = SHELF - 4 * (i + 1)

    drawBoard(ctx, color, left, top, wide, 4)
    fillRect(ctx, PAPER, left + wide - 1, top + 1, 1, 2)
    fillRect(ctx, lighter(color, 0.55), left + 3, top + 2, wide - 7, 1)
  }

  fillRect(ctx, '#e8dcb8', x + 5, SHELF - 13, 3, 1)
}

function drawTin(ctx: Ctx, x: number, bottom: number, color: string): void {
  drawJar(ctx, color, x, bottom, 9, 13)

  const rimRows = [13, 1]

  for (const dy of rimRows) {
    fillRect(ctx, steel, x, bottom - dy, 9, 1)
    fillRect(ctx, darker(steel, 0.4), x + 6, bottom - dy, 3, 1)
  }

  fillRect(ctx, cream, x, bottom - 9, 9, 5)
  fillRect(ctx, darker(cream, 0.35), x + 6, bottom - 9, 3, 5)
  fillEllipse(ctx, x + 4, bottom - 7, 1, 1, '#c8402e')
  fillRect(ctx, '#4a7a44', x + 4, bottom - 9, 2, 1)
}

function drawRollingPin(ctx: Ctx, x: number): void {
  for (let row = 0; row < 46; row++) {
    const isHandle = row < 8 || row > 37
    const isTip = row < 2 || row > 43
    const handleHalf = isTip ? 1 : 2
    const half = isHandle ? handleHalf : 3
    const y = FLOOR - 48 + row

    fillRect(ctx, darker(wood, 0.72), x - half - 1, y, half * 2 + 3, 1)

    for (let dx = -half; dx <= half; dx++) {
      const woodColor = isHandle ? '#8a5630' : '#c08c58'

      let grain: number

      if (noise(row * 3 + dx * 17) > 0.8) {
        grain = 0.12
      } else {
        grain = 0
      }

      const tone = darker(woodColor, Math.max(0, (dx + half) / (half * 2) - 0.3) * 0.6 + grain)

      const pixelColor = dx === 1 - half ? lighter(tone, 0.22) : tone

      fillRect(ctx, pixelColor, x + dx, y, 1, 1)
    }
  }

  for (const [dx, dy, wide] of [
    [-2, 14, 3],
    [0, 20, 3],
    [-1, 27, 4],
  ] as const) {
    fillRect(ctx, '#e6dcc4', x + dx, FLOOR - 48 + dy, wide, 1)
  }
}

function drawMatchbox(ctx: Ctx, x: number): void {
  drawBoard(ctx, '#b8863c', x, LIFT_TOP - 5, 11, 5)
  fillRect(ctx, '#5a3a2c', x, LIFT_TOP - 2, 11, 1)
  drawBoard(ctx, '#3f6a58', x + 1, LIFT_TOP - 11, 9, 6)
  fillRect(ctx, PAPER, x + 3, LIFT_TOP - 9, 5, 2)
  fillRect(ctx, '#b8483a', x + 4, LIFT_TOP - 9, 1, 1)
  fillRect(ctx, '#d8b078', x + 2, LIFT_TOP - 12, 8, 1)
  fillRect(ctx, '#b83828', x + 9, LIFT_TOP - 12, 2, 1)
}

function drawTwine(ctx: Ctx, x: number): void {
  drawBall(ctx, '#b08a58', x, LIFT_TOP - 5, 5, 5)

  for (let i = 0; i < 26; i++) {
    const dx = Math.round(noise(i) * 8) - 4
    const dy = Math.round(noise(i + 30) * 8) - 4

    if (dx * dx + dy * dy < 18) {
      const strandColor = i % 2 ? '#7a5834' : '#dcbc88'
      const strandWidth = i % 3 ? 2 : 1

      fillRect(ctx, strandColor, x + dx, LIFT_TOP - 5 + dy, strandWidth, 1)
    }
  }

  for (let i = 0; i < 9; i++) {
    const tailShift = i > 5 ? 1 : 0

    fillRect(ctx, '#c8a470', x + 5 + tailShift, LIFT_TOP - 3 + i, 1, 1)
  }
}

function drawTeaTowel(ctx: Ctx, x: number): void {
  for (let column = 0; column < 8; column++) {
    const fold = TOWEL_FOLDS[column] ?? 0
    const long = column % 4 === 2 ? 22 : 21

    for (let row = 0; row < long; row++) {
      const isCheck = row % 6 < 2 || column % 5 === 1

      const clothColor = isCheck ? '#5f86a0' : '#dccfb2'

      fillRect(ctx, darker(clothColor, fold), x + column, SHELF + 4 + row, 1, 1)
    }
  }
}

function drawOnion(ctx: Ctx, x: number, size: number, color: string): void {
  fillEllipse(ctx, x + 1, FLOOR - 1, size + 1, 1, 'rgba(8,4,12,.6)')
  drawBall(ctx, color, x, FLOOR - size, size, size - 1)

  const stripeOffsets = [-3, 0, 3]

  for (const dx of stripeOffsets) {
    for (let row = 1 - size; row < size - 1; row++) {
      const bend = Math.round(dx * Math.sqrt(1 - (row / size) ** 2))

      if (Math.abs(bend) < size && noise(row + dx * 9) > 0.3) {
        fillRect(ctx, darker(color, 0.3), x + bend, FLOOR - size + row, 1, 1)
      }
    }
  }

  fillRect(ctx, '#d8b47c', x, FLOOR - size * 2 - 1, 1, 3)
  fillRect(ctx, '#a8844c', x + 1, FLOOR - size * 2, 1, 2)

  const rootOffsets = [-1, 1]

  for (const dx of rootOffsets) {
    fillRect(ctx, '#c8b48c', x + dx, FLOOR - 1, 1, 1)
  }
}

function drawGarlic(ctx: Ctx, x: number): void {
  fillEllipse(ctx, x + 1, FLOOR - 1, 5, 1, 'rgba(8,4,12,.6)')
  drawBall(ctx, '#c8bca4', x, FLOOR - 4, 4, 3)

  const creaseOffsets = [-2, 1]

  for (const dx of creaseOffsets) {
    fillRect(ctx, '#8a7a80', x + dx, FLOOR - 6, 1, 4)
  }

  fillRect(ctx, '#d8ccb0', x, FLOOR - 10, 1, 3)
}
