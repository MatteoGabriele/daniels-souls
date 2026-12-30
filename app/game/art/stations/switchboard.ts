import { noise } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import type { ScreenColors, Station } from './station'

type Ctx = CanvasRenderingContext2D

const STEEL = { body: '#46585a', light: '#6c8284', dark: '#263436' }
const COPPER = { body: '#8a5232', light: '#b87c50' }
const CERAMIC = { body: '#a8a290', dark: '#6e6a5e' }
const RUST = '#6a4028'
const FROM_EDGE = 4

export const switchboard: Station = {
  screen: { x: -7, y: -28 - FROM_EDGE, width: 10, height: 5 },
  signTop: -44 - FROM_EDGE,
  draw: drawSwitchboard,
}

function drawSwitchboard(ctx: Ctx, c: number, floor: number, colors: ScreenColors): void {
  const f = floor - FROM_EDGE

  fillEllipse(ctx, c + 1, f, 11, 1, '#00000066')
  drawInsulators(ctx, c, f)
  drawCabinet(ctx, c, f)
  fillRect(ctx, STEEL.dark, c - 8, f - 29, 12, 7)
  fillRect(ctx, colors.led, c + 6, f - 27, 1, 1)
  fillRect(ctx, '#8c3a2c', c + 6, f - 24, 1, 1)
  drawKnifeSwitch(ctx, c, f)
  drawFuses(ctx, c, f)
}

function drawInsulators(ctx: Ctx, c: number, f: number): void {
  const insulators = [c - 6, c + 3]

  for (const x of insulators) {
    fillRect(ctx, COPPER.body, x + 1, f - 36, 1, 5)

    const discRows = [f - 35, f - 33]

    for (const y of discRows) {
      fillRect(ctx, CERAMIC.body, x, y, 3, 1)
      fillRect(ctx, CERAMIC.dark, x + 1, y + 1, 2, 1)
    }
  }
}

function drawCabinet(ctx: Ctx, c: number, f: number): void {
  const feet = [c - 8, c + 6]

  for (const x of feet) {
    fillRect(ctx, STEEL.dark, x, f - 2, 3, 2)
  }

  fillRect(ctx, STEEL.body, c - 10, f - 31, 20, 29)
  fillRect(ctx, STEEL.light, c - 10, f - 31, 20, 1)
  fillRect(ctx, STEEL.light, c - 10, f - 31, 1, 29)
  fillRect(ctx, STEEL.dark, c + 8, f - 30, 2, 28)

  for (let i = 0; i < 9; i++) {
    const stainColor = i % 2 ? RUST : STEEL.dark

    fillRect(
      ctx,
      stainColor,
      c - 9 + noise(i + 4) * 15,
      f - 5 + noise(i + 30) * 3,
      1 + noise(i) * 3,
      1,
    )
  }

  const hingeOffsets = [-29, -4]

  for (const dy of hingeOffsets) {
    fillRect(ctx, STEEL.light, c + 7, f + dy, 1, 1)
  }
}

function drawKnifeSwitch(ctx: Ctx, c: number, f: number): void {
  fillRect(ctx, '#1c2224', c - 7, f - 20, 8, 13)

  const bladeColumns = [c - 6, c - 2]

  for (const x of bladeColumns) {
    fillRect(ctx, COPPER.light, x, f - 18, 1, 9)
    fillRect(ctx, COPPER.body, x + 1, f - 18, 1, 9)
  }

  fillRect(ctx, '#7c2a22', c - 7, f - 20, 8, 2)
  fillRect(ctx, '#a8463a', c - 7, f - 20, 8, 1)
}

function drawFuses(ctx: Ctx, c: number, f: number): void {
  for (let i = 0; i < 3; i++) {
    fillRect(ctx, CERAMIC.body, c + 3, f - 19 + i * 4, 4, 2)
    fillRect(ctx, COPPER.body, c + 3, f - 19 + i * 4, 1, 2)
    fillRect(ctx, CERAMIC.dark, c + 4, f - 18 + i * 4, 3, 1)
  }
}
