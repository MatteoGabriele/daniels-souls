import { noise } from '#engine/math'
import { drawText, fillEllipse, fillRect } from '#engine/pixel'
import { denVent } from '../level'

type Ctx = CanvasRenderingContext2D

const { x: X, y: Y } = denVent
const NOTES = ['#f0d860', '#f0a0b8', '#90d0c0']
export const MONITOR = { x: X + 309, y: Y - 31, width: 19, height: 12 }

export function drawOfficeWall(ctx: Ctx): void {
  drawWhiteboard(ctx)
  drawPartition(ctx)
  drawCabinets(ctx)
}

export function drawOfficeFloor(ctx: Ctx): void {
  drawTripod(ctx, X + 56)
  drawCooler(ctx, X + 77)
  drawDesk(ctx)
  drawChair(ctx, X + 346)
}

function drawWhiteboard(ctx: Ctx): void {
  const left = X + 312
  const top = 90

  fillRect(ctx, '#8a8e98', left, top, 27, 23)
  fillRect(ctx, '#e8ecec', left + 1, top + 1, 25, 21)
  drawText(ctx, 'USERS', left + 4, top + 3, '#3a4a6a')

  for (let dx = 0; dx < 19; dx++) {
    fillRect(ctx, '#d02c34', left + 4 + dx, top + 20 - 1.12 ** dx * 1.2, 1, 1)
  }

  fillRect(ctx, '#3a4a6a', left + 3, top + 11, 1, 10)
  fillRect(ctx, '#3a4a6a', left + 3, top + 21, 21, 1)
}

function drawPartition(ctx: Ctx): void {
  for (let panel = 0; panel < 4; panel++) {
    const left = X + 252 + panel * 26

    fillRect(ctx, '#46566e', left, Y - 36, 25, 36)
    fillRect(ctx, '#8a94a4', left, Y - 37, 26, 2)
    fillRect(ctx, '#2e3a4c', left + 25, Y - 36, 1, 36)
  }

  for (let i = 0; i < 13; i++) {
    fillRect(
      ctx,
      NOTES[i % 3] ?? '#f0d860',
      X + 256 + noise(i * 4.3) * 92,
      Y - 33 + noise(i * 9.1) * 12,
      3,
      3,
    )
  }
}

function drawCabinets(ctx: Ctx): void {
  for (const [dx, height] of [
    [104, 38],
    [121, 38],
    [138, 27],
  ] as const) {
    const left = X + dx - 3

    fillRect(ctx, '#5e6a78', left, Y - height, 16, height)
    fillRect(ctx, '#8a98a6', left, Y - height, 16, 1)

    for (let dy = 3; dy < height - 4; dy += 11) {
      fillRect(ctx, '#465260', left + 1, Y - height + dy, 14, 9)
      fillRect(ctx, '#c0c8d0', left + 6, Y - height + dy + 3, 4, 1)
    }
  }

  drawBoombox(ctx, X + 111, Y - 38)
  fillRect(ctx, '#c86a3a', X + 129, Y - 42, 5, 4)

  const streamerOffsets = [-3, -1, 1, 3]

  for (const dx of streamerOffsets) {
    for (let step = 0; step < 6; step++) {
      const droop = Math.max(0, step - 3) * 2

      fillRect(ctx, '#6a8a3a', X + 131 + (dx * step) / 5, Y - 43 - step + droop, 1, 1)
    }
  }

  for (const [dy, color] of [
    [3, '#c8a070'],
    [6, '#d8b080'],
    [9, '#c8a070'],
  ] as const) {
    fillRect(ctx, color, X + 137, Y - 27 - dy, 13, 2)
  }
}

function drawBoombox(ctx: Ctx, left: number, floor: number): void {
  fillRect(ctx, '#d84a6a', left, floor - 9, 16, 9)
  fillRect(ctx, '#f08aa0', left, floor - 9, 16, 1)

  const speakerOffsets = [4, 12]

  for (const dx of speakerOffsets) {
    fillEllipse(ctx, left + dx, floor - 4, 2, 2, '#2a1a24')
  }

  fillRect(ctx, '#f0e0b0', left + 6, floor - 7, 4, 2)
  fillRect(ctx, '#9a9aa4', left + 2, floor - 12, 12, 1)

  const handleOffsets = [2, 13]

  for (const dx of handleOffsets) {
    fillRect(ctx, '#9a9aa4', left + dx, floor - 11, 1, 2)
  }
}

function drawTripod(ctx: Ctx, left: number): void {
  const legSides = [-1, 0, 1]

  for (const side of legSides) {
    for (let step = 0; step < 16; step++) {
      fillRect(ctx, '#5a5e6a', left + (side * step) / 3, Y - 16 + step, 1, 1)
    }
  }

  fillRect(ctx, '#3a3e4a', left - 5, Y - 24, 11, 8)
  fillRect(ctx, '#8a90a0', left - 5, Y - 24, 11, 1)
  fillRect(ctx, '#c8d8e0', left - 3, Y - 22, 7, 5)
  fillRect(ctx, '#3a3e4a', left - 2, Y - 27, 5, 3)
}

function drawCooler(ctx: Ctx, left: number): void {
  fillRect(ctx, '#d0d4d4', left, Y - 18, 9, 18)
  fillRect(ctx, '#9aa0a4', left, Y - 11, 9, 1)
  fillRect(ctx, '#4a8ad0', left + 2, Y - 15, 2, 2)
  fillRect(ctx, '#d05050', left + 5, Y - 15, 2, 2)
  fillRect(ctx, '#7ab8d8', left + 1, Y - 28, 7, 9)
  fillRect(ctx, '#a8dcec', left + 2, Y - 27, 1, 7)
  fillRect(ctx, '#5a94b4', left + 3, Y - 19, 3, 1)

  for (let dx = 0; dx < 9; dx++) {
    const trimColor = dx % 2 ? '#f08ab0' : '#f0d060'

    const sag = Math.round(Math.sin((dx / 8) * Math.PI) * 3)

    fillRect(ctx, trimColor, left + dx, Y - 20 + sag, 1, 2)
  }
}

function drawDesk(ctx: Ctx): void {
  const left = X + 304

  fillRect(ctx, '#a88058', left, Y - 15, 40, 2)
  fillRect(ctx, '#6e5038', left + 1, Y - 13, 2, 13)
  fillRect(ctx, '#7e5e42', left + 27, Y - 13, 12, 13)

  const paperHeights = [12, 6]

  for (const dy of paperHeights) {
    fillRect(ctx, '#d0b890', left + 31, Y - dy + 2, 4, 1)
  }

  fillRect(ctx, '#c8c0a8', left + 3, Y - 34, 24, 17)
  fillRect(ctx, '#e4dcc4', left + 3, Y - 34, 24, 1)
  fillRect(ctx, '#a8a088', left + 9, Y - 17, 12, 2)
  fillRect(ctx, '#0a1a16', MONITOR.x, MONITOR.y, MONITOR.width, MONITOR.height)
  fillRect(ctx, '#d8d0b8', left + 5, Y - 16, 14, 1)
  fillRect(ctx, '#a87c4c', left + 27, Y - 26, 15, 11)
  fillRect(ctx, '#f0e8e0', left + 28, Y - 23, 13, 7)
  drawText(ctx, 'NPM', left + 29, Y - 22, '#d02c34')

  const cupOffsets = [30, 36]

  for (const dx of cupOffsets) {
    fillRect(ctx, '#e85a6a', left + dx, Y - 28, 3, 2)
  }

  fillRect(ctx, '#e85a6a', left + 33, Y - 27, 3, 3)
}

function drawChair(ctx: Ctx, left: number): void {
  fillRect(ctx, '#3a4458', left, Y - 21, 3, 11)
  fillRect(ctx, '#46546c', left - 8, Y - 10, 11, 3)
  fillRect(ctx, '#8a8e98', left - 3, Y - 7, 1, 5)
  fillRect(ctx, '#5a5e68', left - 8, Y - 2, 11, 1)

  const wheelOffsets = [-8, -3, 2]

  for (const dx of wheelOffsets) {
    fillRect(ctx, '#2a2c34', left + dx, Y - 1, 1, 1)
  }
}
