import type { Point } from '../level'
import { drawText, fillEllipse, fillRect } from '../pixel'
import { drawParcel } from './parcels'

type Ctx = CanvasRenderingContext2D

const PAPER = '#e0d8c0'
const INK = '#a02430'
const TOWER_BLOCKS = [[40, 12, 0], [32, 10, 3], [36, 13, -2], [26, 10, 2], [30, 11, -3], [18, 9, 1]] as const
const PIN = { width: 4, height: 9 }

export function drawBalancedTower(ctx: Ctx, { x, y }: Point, random: () => number): void {
  fillRect(ctx, '#c8402e', x + 9, y - PIN.height, PIN.width, PIN.height)
  fillRect(ctx, '#f07a5a', x + 9, y - PIN.height, 1, PIN.height)
  let bottom = y - PIN.height
  for (const [width, height, shift] of TOWER_BLOCKS) {
    drawParcel(ctx, { x: x - Math.floor(width / 2) + shift, bottom, width, height }, random)
    bottom -= height
  }
  drawText(ctx, '< 1 DEV', x + 16, y - 7, '#d8c8a0')
}

export function drawMissingPackage(ctx: Ctx, { x, y }: Point): void {
  fillRect(ctx, '#17151c', x, y - 21, 37, 21)
  fillRect(ctx, '#5a5460', x + 5, y - 1, 27, 1)
  for (const side of [5, 31]) for (let dy = 3; dy < 16; dy += 3) fillRect(ctx, '#5a5460', x + side, y - dy, 1, 1)
  fillRect(ctx, PAPER, x + 1, y - 13, 35, 7)
  drawText(ctx, 'LEFT PAD', x + 3, y - 12, INK)
}

export function drawOddAndEven(ctx: Ctx, { x, y }: Point): void {
  for (const [i, text] of ['IS ODD', 'IS EVEN'].entries()) {
    const width = 34 - i * 2
    const top = y - 10 * (i + 1)
    fillRect(ctx, i ? '#a08050' : '#8a6a44', x + i, top, width, 10)
    fillRect(ctx, '#bc9a68', x + i, top, width, 1)
    fillRect(ctx, PAPER, x + i + 1, top + 2, width - 2, 7)
    drawText(ctx, text, x + i + 2 + (1 - i) * 3, top + 3, INK)
  }
}

export function drawLockedPackage(ctx: Ctx, { x, y }: Point): void {
  fillRect(ctx, '#8a6a44', x, y - 17, 24, 17)
  fillRect(ctx, '#a8845a', x, y - 17, 24, 1)
  for (let i = 0; i < 24; i++) {
    for (const dy of [Math.round(i * 0.66), 16 - Math.round(i * 0.66)]) fillRect(ctx, i % 3 ? '#a8aeb8' : '#5a606c', x + i, y - 17 + dy, 1, 1)
  }
  fillEllipse(ctx, x + 12, y - 12, 3, 3, '#c8ccd4')
  fillRect(ctx, '#e0a83a', x + 8, y - 11, 9, 7)
  fillRect(ctx, '#ffd878', x + 8, y - 11, 9, 1)
  fillRect(ctx, '#3a2a14', x + 12, y - 9, 1, 3)
}

export function drawInstallScreen(ctx: Ctx, { x, y }: Point, clock: number): void {
  drawText(ctx, '99%', x - 5, y - 21, '#ffb040')
  fillRect(ctx, '#5a3c14', x - 6, y - 15, 12, 2)
  fillRect(ctx, '#ffb040', x - 6, y - 15, Math.floor(clock * 1.5) % 2 ? 11 : 10, 2)
}
