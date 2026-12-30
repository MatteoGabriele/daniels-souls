import { fillEllipse, fillRect } from '#engine/pixel'
import type { ScreenColors, Station } from './station'

type Ctx = CanvasRenderingContext2D

const STEEL = { body: '#98a0ac', light: '#d0d6de', dark: '#525864' }
const BOX = { body: '#d8d4c8', light: '#f4f0e6', dark: '#8a867c' }
const SOLAR = { cell: '#2a4a8a', line: '#8ab0e8' }

export const weatherStation: Station = {
  screen: { x: -5, y: -21, width: 10, height: 5 },
  signTop: -34,
  draw: drawWeatherStation,
}

function drawWeatherStation(ctx: Ctx, c: number, f: number, colors: ScreenColors): void {
  fillEllipse(ctx, c, f, 11, 1, '#00000066')
  fillRect(ctx, STEEL.body, c - 1, f - 49, 2, 49)
  fillRect(ctx, STEEL.light, c - 1, f - 49, 1, 49)

  for (let i = 0; i < 9; i++) {
    fillRect(ctx, STEEL.dark, c - 2 - i * 0.8, f - 9 + i, 1, 1)
    fillRect(ctx, STEEL.dark, c + 1 + i * 0.8, f - 9 + i, 1, 1)
  }

  fillRect(ctx, BOX.body, c - 7, f - 23, 14, 13)
  fillRect(ctx, BOX.light, c - 8, f - 24, 16, 1)
  fillRect(ctx, BOX.dark, c + 6, f - 23, 1, 13)
  fillRect(ctx, '#20242c', c - 6, f - 22, 12, 7)

  const slatOffsets = [-14, -12]

  for (const dy of slatOffsets) {
    fillRect(ctx, BOX.dark, c - 5, f + dy, 7, 1)
  }

  fillRect(ctx, colors.led, c + 4, f - 13, 1, 1)
  drawSolarPanel(ctx, c + 2, f - 41)
  drawWindVane(ctx, c, f - 49)
}

function drawSolarPanel(ctx: Ctx, x: number, y: number): void {
  for (let i = 0; i < 9; i++) {
    const cellColor = i % 3 ? SOLAR.cell : SOLAR.line

    fillRect(ctx, cellColor, x + i, y - Math.floor(i / 2), 1, 4)
  }
}

function drawWindVane(ctx: Ctx, c: number, top: number): void {
  fillRect(ctx, STEEL.light, c - 8, top, 12, 1)
  fillRect(ctx, '#d8402e', c - 9, top - 1, 3, 3)
  fillRect(ctx, STEEL.light, c + 3, top - 1, 1, 3)
  fillRect(ctx, STEEL.light, c + 4, top, 1, 1)
}
