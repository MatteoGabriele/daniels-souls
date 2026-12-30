import { fillEllipse, fillRect } from '#engine/pixel'
import type { ScreenColors, Station } from './station'

type Ctx = CanvasRenderingContext2D

const IRON = { body: '#565058', light: '#8a8088', dark: '#2c282e' }
const COPPER = { body: '#a0603a', light: '#d08a5a' }

export const forgeConsole: Station = {
  screen: { x: -5, y: -20, width: 10, height: 5 },
  signTop: -38,
  draw: drawConsole,
}

function drawConsole(ctx: Ctx, c: number, f: number, colors: ScreenColors): void {
  fillEllipse(ctx, c, f, 11, 1, '#00000066')

  const pipes = [c - 7, c + 5]

  for (const x of pipes) {
    fillRect(ctx, COPPER.body, x, f - 31, 2, 29)
    fillRect(ctx, COPPER.light, x, f - 31, 1, 29)
    fillRect(ctx, COPPER.light, x - 1, f - 25, 4, 1)
  }

  fillRect(ctx, IRON.body, c - 8, f - 22, 16, 20)
  fillRect(ctx, IRON.light, c - 8, f - 22, 16, 1)
  fillRect(ctx, IRON.dark, c + 7, f - 21, 1, 19)
  fillRect(ctx, IRON.dark, c - 6, f - 21, 12, 7)

  for (const [dx, dy] of [
    [-7, -13],
    [6, -13],
    [-7, -4],
    [6, -4],
  ] as const) {
    fillRect(ctx, IRON.light, c + dx, f + dy, 1, 1)
  }

  drawDial(ctx, c - 3, f - 9)
  fillRect(ctx, IRON.dark, c + 2, f - 12, 2, 7)
  fillRect(ctx, '#d8402e', c + 1, f - 12, 4, 2)
  fillRect(ctx, colors.led, c + 5, f - 6, 1, 1)

  for (let x = c - 8; x < c + 8; x += 4) {
    fillRect(ctx, '#d8a030', x, f - 2, 2, 2)
    fillRect(ctx, '#1a1618', x + 2, f - 2, 2, 2)
  }
}

function drawDial(ctx: Ctx, x: number, y: number): void {
  fillEllipse(ctx, x, y, 3, 3, COPPER.light)
  fillEllipse(ctx, x, y, 2, 2, '#f0e8d8')
  fillRect(ctx, '#c02a20', x, y - 1, 1, 2)
  fillRect(ctx, '#c02a20', x + 1, y - 2, 1, 1)
}
