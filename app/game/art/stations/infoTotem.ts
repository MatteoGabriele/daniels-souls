import { fillEllipse, fillRect } from '../../pixel'
import type { ScreenColors, Station } from './station'

type Ctx = CanvasRenderingContext2D

const SHELL = { body: '#c8ccd6', light: '#f0f2f6', dark: '#7a8090' }
const MAP = { land: '#1e4a3a', path: '#c8b88a', building: '#5a86c0', here: '#ff5a4a' }

export const infoTotem: Station = { screen: { x: -5, y: -27, width: 10, height: 5 }, signTop: -38, draw: drawTotem }

function drawTotem(ctx: Ctx, c: number, f: number, colors: ScreenColors): void {
  fillEllipse(ctx, c + 1, f, 11, 1, '#00000066')
  fillRect(ctx, SHELL.dark, c - 8, f - 2, 16, 2)
  fillRect(ctx, SHELL.body, c - 7, f - 31, 14, 29)
  fillRect(ctx, SHELL.light, c - 7, f - 31, 1, 29)
  fillRect(ctx, SHELL.dark, c + 6, f - 31, 1, 29)
  fillRect(ctx, '#14181e', c - 6, f - 28, 12, 19)
  drawMap(ctx, c - 5, f - 21)
  fillRect(ctx, colors.led, c - 1, f - 6, 2, 1)
}

function drawMap(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, MAP.land, x, y, 10, 11)
  fillRect(ctx, MAP.path, x, y + 6, 10, 1)
  fillRect(ctx, MAP.path, x + 4, y + 2, 1, 8)
  fillRect(ctx, MAP.building, x + 6, y + 1, 3, 4)
  fillRect(ctx, MAP.building, x + 1, y + 2, 2, 3)
  fillRect(ctx, MAP.building, x + 6, y + 8, 3, 2)
  fillRect(ctx, MAP.here, x + 1, y + 7, 2, 2)
}
