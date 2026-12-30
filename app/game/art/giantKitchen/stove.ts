import { darker, lighter } from '#engine/materials'
import { noise } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import { COLORS, COUNTER, FLOOR, KETTLE, OVEN, STOVE } from './layout'
import { drawOvenWindow } from './oven'
import { drawBoard, drawKnob, roundTone, type RoundLight } from './shapes'

type Ctx = CanvasRenderingContext2D

const { enamel, brass, iron, steel, cream } = COLORS
const { left: LEFT, right: RIGHT } = STOVE
const WIDTH = RIGHT - LEFT
const TOP = COUNTER.top

export function drawStove(ctx: Ctx): void {
  fillRect(ctx, darker(enamel, 0.7), LEFT - 1, TOP, WIDTH + 2, FLOOR - TOP)
  drawBoard(ctx, enamel, LEFT, TOP, WIDTH, FLOOR - TOP - 5)

  const feet = [LEFT + 3, RIGHT - 9]

  for (const x of feet) {
    fillRect(ctx, iron, x, FLOOR - 5, 6, 5)
  }

  drawControls(ctx)
  drawOven(ctx)
  drawDrawer(ctx)
  drawWear(ctx)
  drawHob(ctx)
  drawKettle(ctx)
  drawPot(ctx)
}

function drawControls(ctx: Ctx): void {
  fillRect(ctx, darker(cream, 0.1), LEFT + 3, TOP + 5, WIDTH - 6, 12)
  fillRect(ctx, lighter(cream), LEFT + 3, TOP + 5, WIDTH - 6, 1)
  fillRect(ctx, darker(cream, 0.45), LEFT + 3, TOP + 16, WIDTH - 6, 1)

  for (let i = 0; i < 5; i++) {
    const x = LEFT + 11 + i * 11

    drawKnob(ctx, iron, x, TOP + 11)

    const handX = i === 0 ? x + 1 : x

    fillRect(ctx, lighter(iron, 0.7), handX, TOP + 9, 1, 2)

    for (const [dx, dy] of [
      [-4, -3],
      [0, -5],
      [4, -3],
    ] as const) {
      fillRect(ctx, darker(cream, 0.55), x + dx, TOP + 11 + dy, 1, 1)
    }

    fillRect(ctx, darker(cream, 0.26), x - 2, TOP + 15, 5, 1)
  }
}

function drawOven(ctx: Ctx): void {
  const { left, right, top, bottom } = OVEN

  drawBoard(ctx, darker(enamel, 0.1), LEFT + 4, top - 7, WIDTH - 8, bottom - top + 12)
  fillRect(ctx, 'rgba(8,4,12,.5)', LEFT + 8, top - 2, WIDTH - 16, 1)
  fillRect(ctx, darker(steel, 0.3), LEFT + 7, top - 5, WIDTH - 14, 3)
  fillRect(ctx, lighter(steel, 0.5), LEFT + 7, top - 5, WIDTH - 14, 1)
  fillRect(ctx, iron, left - 2, top, right - left + 4, bottom - top + 2)
  drawOvenWindow(ctx)
}

function drawWear(ctx: Ctx): void {
  for (let i = 0; i < 16; i++) {
    const x = LEFT + 1 + noise(i * 5) * (WIDTH - 4)
    const spread = noise(i)
    const lowY = FLOOR - 7 - spread * 8
    const highY = TOP + 17 + spread * 5
    const y = i % 2 ? lowY : highY

    const extraWidth = i % 3 ? 0 : 1

    fillRect(ctx, darker(enamel, 0.72), x, y, 1 + extraWidth, 1)
    fillRect(ctx, lighter(enamel, 0.3), x, y - 1, 1, 1)
  }

  for (const [dx, long] of [
    [2, 26],
    [16, 5],
    [33, 4],
    [47, 6],
  ] as const) {
    fillRect(ctx, 'rgba(58,26,12,.5)', LEFT + dx, TOP + 2, 1, long)
    fillRect(ctx, 'rgba(58,26,12,.7)', LEFT + dx, TOP + 2 + long, 1, 2)
  }

  for (let y = TOP + 20; y < FLOOR - 7; y++) {
    if (noise(y) > 0.5) {
      fillRect(ctx, 'rgba(30,10,8,.22)', LEFT + 1, y, 1 + Math.floor(noise(y + 9) * 3), 1)
    }
  }
}

function drawDrawer(ctx: Ctx): void {
  drawBoard(ctx, darker(enamel, 0.1), LEFT + 4, FLOOR - 15, WIDTH - 8, 9)
  fillRect(ctx, darker(steel, 0.3), LEFT + WIDTH / 2 - 9, FLOOR - 12, 18, 2)
  fillRect(ctx, lighter(steel, 0.5), LEFT + WIDTH / 2 - 9, FLOOR - 12, 18, 1)
}

function drawHob(ctx: Ctx): void {
  fillRect(ctx, darker(steel, 0.35), LEFT, TOP - 1, WIDTH, 3)
  fillRect(ctx, lighter(steel, 0.25), LEFT, TOP - 1, WIDTH, 1)

  const grates = [KETTLE.x - 13, KETTLE.x + 17]

  for (const x of grates) {
    fillRect(ctx, iron, x, TOP - 4, 27, 1)

    const barOffsets = [1, 13, 25]

    for (const dx of barOffsets) {
      fillRect(ctx, iron, x + dx, TOP - 4, 1, 3)
    }
  }
}

const KETTLE_LIGHT: RoundLight = {
  shineFrom: 0.18,
  shineTo: 0.36,
  shine: 0.36,
  shadeFrom: 0.66,
  shade: 0.22,
  edgeFrom: 0.84,
  edge: 0.42,
}

function drawKettle(ctx: Ctx): void {
  const { x, y } = KETTLE
  const color = '#4f86a0'

  for (let row = 0; row < 19; row++) {
    const half = Math.round(12 - 5.5 * (row / 18) ** 2.4)

    fillRect(ctx, darker(color, 0.7), x - half - 1, y - row - 1, half * 2 + 3, 1)

    for (let dx = -half; dx <= half; dx++) {
      const share = (dx + half) / (half * 2)

      fillRect(ctx, roundTone(color, share, KETTLE_LIGHT), x + dx, y - row - 1, 1, 1)
    }
  }

  fillRect(ctx, darker(color, 0.45), x - 7, y - 20, 15, 1)
  fillRect(ctx, lighter(color, 0.2), x - 5, y - 22, 11, 2)
  drawKnob(ctx, iron, x, y - 24, 2)

  for (let i = 0; i < 9; i++) {
    const spoutColor = i < 7 ? color : lighter(color, 0.3)

    fillRect(ctx, spoutColor, x + 10 + i, y - 7 - i, 4, 3)
  }

  for (let i = -10; i <= 10; i++) {
    const rise = Math.round(Math.sqrt(100 - i * i) * 0.9)
    const handleColor = i < 0 ? '#8a5a36' : '#5c3a24'
    const handleHeight = Math.abs(i) > 7 ? 4 : 2

    fillRect(ctx, handleColor, x + i, y - 19 - rise, 1, handleHeight)
  }
}

const POT_LIGHT: RoundLight = {
  shineFrom: 0.14,
  shineTo: 0.32,
  shine: 0.5,
  shadeFrom: 0.62,
  shade: 0.25,
  edgeFrom: 0.84,
  edge: 0.45,
}

function drawPot(ctx: Ctx): void {
  const x = KETTLE.x + 19
  const y = TOP - 4

  for (let dx = 0; dx < 23; dx++) {
    const share = dx / 22

    fillRect(ctx, roundTone(steel, share, POT_LIGHT), x + dx, y - 15, 1, 15)
  }

  fillRect(ctx, darker(steel, 0.55), x - 1, y - 1, 25, 1)
  fillRect(ctx, lighter(steel, 0.4), x - 1, y - 16, 25, 1)
  fillRect(ctx, darker(steel, 0.5), x - 1, y - 15, 25, 1)

  const handleOffsets = [-4, 23]

  for (const dx of handleOffsets) {
    fillRect(ctx, iron, x + dx, y - 12, 4, 2)
  }

  for (let i = 0; i < 16; i++) {
    const spoonColor = i % 4 ? '#b8844c' : '#d8a468'

    fillRect(ctx, spoonColor, x + 14 + Math.floor(i / 3), y - 17 - i, 2, 1)
  }

  fillEllipse(ctx, x + 20, y - 34, 2, 3, '#b8844c')
  fillRect(ctx, brass, x + 9, y - 9, 5, 3)
}
