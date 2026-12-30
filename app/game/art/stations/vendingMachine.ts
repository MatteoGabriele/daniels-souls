import { fillEllipse, fillRect } from '#engine/pixel'
import type { ScreenColors, Station } from './station'

type Ctx = CanvasRenderingContext2D

const SHELL = { body: '#a8323c', light: '#d85a5e', dark: '#641c28' }
const GLASS = '#22384a'
const SHELF = '#8aa0b0'
const CANS = ['#00dc82', '#ffd84a', '#7ae8ff', '#ff9f40']

export const vendingMachine: Station = {
  screen: { x: 3, y: -26, width: 6, height: 5 },
  signTop: -40,
  draw: drawVendingMachine,
}

function drawVendingMachine(ctx: Ctx, c: number, f: number, colors: ScreenColors): void {
  fillEllipse(ctx, c + 1, f, 13, 1, '#00000066')
  fillRect(ctx, '#14161c', c - 9, f - 2, 18, 2)
  fillRect(ctx, SHELL.body, c - 10, f - 32, 20, 30)
  fillRect(ctx, SHELL.light, c - 10, f - 32, 20, 1)
  fillRect(ctx, SHELL.light, c - 10, f - 32, 1, 30)
  fillRect(ctx, SHELL.dark, c + 9, f - 31, 1, 29)
  fillRect(ctx, GLASS, c - 8, f - 29, 10, 19)

  for (let row = 0; row < 3; row++) {
    drawShelf(ctx, c - 8, f - 28 + row * 6, row)
  }

  fillRect(ctx, '#14161c', c - 7, f - 7, 9, 3)

  for (let row = 0; row < 3; row++) {
    fillRect(ctx, '#e8ccc8', c + 4, f - 18 + row * 2, 3, 1)
  }

  fillRect(ctx, '#14161c', c + 5, f - 10, 1, 3)
  fillRect(ctx, colors.led, c + 7, f - 10, 1, 1)
}

function drawShelf(ctx: Ctx, x: number, y: number, row: number): void {
  for (let i = 0; i < 3; i++) {
    fillRect(ctx, CANS[(i + row) % CANS.length] ?? SHELF, x + 1 + i * 3, y + 1, 2, 4)
    fillRect(ctx, '#e8ecf0', x + 1 + i * 3, y + 1, 2, 1)
  }

  fillRect(ctx, SHELF, x, y + 5, 10, 1)
}
