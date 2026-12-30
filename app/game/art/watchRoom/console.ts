import { fillRect } from '#engine/pixel'
import { CONSOLE, FLOOR, RACK_TOP, REELS, SCREEN, SCREENS } from './layout'

type Ctx = CanvasRenderingContext2D

const BUTTONS = ['#d8ccb0', '#c04a3a', '#4aa060', '#c8962e']
const PRINTER_X = CONSOLE.left + 37

export function drawConsole(ctx: Ctx): void {
  drawScreenRack(ctx)
  drawTable(ctx)
  drawPrinter(ctx)
}

function drawScreenRack(ctx: Ctx): void {
  const { left, width } = CONSOLE

  fillRect(ctx, '#2e3236', left, RACK_TOP, width, 30)
  fillRect(ctx, '#5c6468', left, RACK_TOP, width, 1)

  const rackEdges = [left, left + width - 1]

  for (const x of rackEdges) {
    fillRect(ctx, '#5c6468', x, RACK_TOP, 1, FLOOR - RACK_TOP)
  }

  for (const { x, y } of SCREENS) {
    fillRect(ctx, '#a89c80', x, y, 16, 12)
    fillRect(ctx, '#c8bc9c', x, y, 16, 1)
    fillRect(ctx, '#7a705a', x, y + 11, 16, 1)
    fillRect(ctx, '#0a1210', x + 1, y + 1, SCREEN.width, SCREEN.height)

    const textRows = [2, 4]

    for (const dy of textRows) {
      fillRect(ctx, '#5a4e3c', x + 14, y + dy, 1, 1)
    }
  }
}

function drawTable(ctx: Ctx): void {
  const { left, width, top } = CONSOLE

  fillRect(ctx, '#4a463c', left + 3, top + 2, 20, FLOOR - top - 2)
  fillRect(ctx, '#3a362e', left + 50, top + 2, 20, FLOOR - top - 2)
  fillRect(ctx, '#b4a888', left, top, width, 1)
  fillRect(ctx, '#8a7e64', left, top + 1, width, 1)

  for (let i = 0; i < 14; i++) {
    fillRect(ctx, BUTTONS[i % BUTTONS.length] ?? '#d8ccb0', left + 5 + i * 2, top - 1, 1, 1)
  }

  for (const { x, y } of REELS) {
    for (let i = 0; i < 12; i++) {
      fillRect(
        ctx,
        '#c8bc9c',
        x + Math.cos((i / 6) * Math.PI) * 3,
        y + Math.sin((i / 6) * Math.PI) * 3,
        1,
        1,
      )
    }
  }
}

function drawPrinter(ctx: Ctx): void {
  const { top } = CONSOLE

  fillRect(ctx, '#d8d4c4', PRINTER_X, top - 3, 9, 3)
  fillRect(ctx, '#e8e4d4', PRINTER_X + 2, top, 5, FLOOR - top - 2)

  for (let y = top + 2; y < FLOOR - 3; y += 2) {
    fillRect(ctx, '#9aa09a', PRINTER_X + 3, y, 3, 1)
  }

  fillRect(ctx, '#e8e4d4', PRINTER_X - 6, FLOOR - 3, 13, 3)
  fillRect(ctx, '#b0ac9c', PRINTER_X - 5, FLOOR - 2, 12, 1)
}
