import { drawHazard, drawPanels, drawRun, drawStreaks } from '#engine/materials'
import { noise } from '#engine/math'
import { drawText, fillEllipse, fillRect } from '#engine/pixel'
import { FLOOR, PANEL, PRESS } from './layout'

type Ctx = CanvasRenderingContext2D

const { left, width, top } = PRESS
const GREEN = '#4c6456'
const STEEL = '#6c727e'
const PILLAR = 14
const MOUTH = { left: left + PILLAR, width: width - PILLAR * 2, top: top + 42, bottom: FLOOR - 10 }
const PLATE = MOUTH.top + 12
const SCRAPS = ['#b49a78', '#d8ccb0', '#94785a', '#a88a4a', '#6c86a4']

export function drawPress(ctx: Ctx): void {
  drawHopper(ctx)
  drawFrame(ctx)
  drawMouth(ctx)
  drawRams(ctx)
  drawPanel(ctx)
}

function drawHopper(ctx: Ctx): void {
  for (let row = 0; row < 18; row++) {
    const half = 38 - Math.floor(row / 1.6)
    const plate = row % 9 === 8 ? '#424856' : '#565c6a'

    const hopperColor = row < 2 ? '#8a90a0' : plate

    fillRect(ctx, hopperColor, left + width / 2 - half, top - 18 + row, half * 2, 1)

    fillRect(ctx, '#3a3e4a', left + width / 2 + half - 3, top - 18 + row, 3, 1)
  }

  for (let i = 0; i < 9; i++) {
    const x = left + 20 + i * 7

    fillRect(
      ctx,
      SCRAPS[i % SCRAPS.length] ?? '#d8ccb0',
      x,
      top - 22 - Math.round(noise(i + 5) * 4),
      6,
      5 + Math.round(noise(i + 5) * 4),
    )
  }
}

function drawFrame(ctx: Ctx): void {
  const beam = { left: left - 3, top, width: width + 6, height: 28 }

  drawPanels(ctx, beam, { color: GREEN, width: 37, height: 28, seed: 4 })
  drawStreaks(ctx, beam, 12, 31, 0.34)
  fillRect(ctx, '#2a3a32', beam.left, top + 27, beam.width, 2)
  fillRect(ctx, '#d8d0b8', left + 31, top + 7, 43, 11)
  fillRect(ctx, '#9c9684', left + 31, top + 17, 43, 1)
  drawText(ctx, 'BUNDLER', left + 39, top + 10, '#3a2a24')

  const pillars = [left, left + width - PILLAR]

  for (const x of pillars) {
    const pillar = { left: x, top: top + 28, width: PILLAR, height: FLOOR - top - 28 }

    drawPanels(ctx, pillar, { color: GREEN, width: PILLAR, height: 22, seed: x })
    drawStreaks(ctx, pillar, 5, x, 0.32)
    fillRect(ctx, '#33463c', x + PILLAR - 2, pillar.top, 2, pillar.height)
    fillRect(ctx, '#3e4450', x - 2, FLOOR - 4, PILLAR + 4, 4)
    fillRect(ctx, '#7a808e', x - 2, FLOOR - 4, PILLAR + 4, 1)
  }

  for (const [dx, dy] of [
    [2, 60],
    [8, 71],
    [94, 52],
    [98, 78],
  ] as const) {
    fillRect(ctx, '#7a4a30', left + dx, top + dy, 4, 2)
    fillRect(ctx, '#5a3424', left + dx + 1, top + dy + 2, 2, 3)
  }
}

function drawMouth(ctx: Ctx): void {
  fillRect(ctx, '#0a080e', MOUTH.left, top + 29, MOUTH.width, FLOOR - top - 29)
  fillRect(ctx, STEEL, MOUTH.left, PLATE, MOUTH.width, 7)
  fillRect(ctx, '#9aa0ac', MOUTH.left, PLATE, MOUTH.width, 1)

  drawHazard(
    ctx,
    { left: MOUTH.left, top: PLATE + 7, width: MOUTH.width, height: 4 },
    '#2a2620',
    '#b08a34',
  )

  for (let i = 0; i < 46; i++) {
    const x = MOUTH.left + noise(i * 3.7) * (MOUTH.width - 9)
    const y = MOUTH.bottom - 1 - Math.round(noise(i * 5.3) * 13)
    const color = SCRAPS[i % SCRAPS.length] ?? '#d8ccb0'

    fillRect(ctx, color, x, y, 5 + noise(i) * 5, 3)
    fillRect(ctx, 'rgba(20,14,20,.4)', x, y + 2, 5 + noise(i) * 5, 1)
  }

  fillRect(ctx, '#4a505e', MOUTH.left, MOUTH.bottom, MOUTH.width, FLOOR - MOUTH.bottom)
  fillRect(ctx, '#8a90a0', MOUTH.left, MOUTH.bottom, MOUTH.width, 1)

  for (let x = MOUTH.left + 3; x < MOUTH.left + MOUTH.width; x += 9) {
    fillRect(ctx, '#2c303a', x, MOUTH.bottom + 4, 2, 2)
  }
}

function drawRams(ctx: Ctx): void {
  const pipeOffsets = [28, 68]

  for (const dx of pipeOffsets) {
    drawRun(ctx, { x: left + dx, y: top + 26, length: 8, size: 9, color: '#5a606e', upright: true })
    fillRect(ctx, '#a4aab6', left + dx + 2, top + 34, 5, PLATE - top - 34)
    fillRect(ctx, '#d4d8de', left + dx + 3, top + 34, 1, PLATE - top - 34)
    fillRect(ctx, '#5a606e', left + dx + 6, top + 34, 1, PLATE - top - 34)
  }

  for (let step = 0; step < 24; step++) {
    fillRect(ctx, '#1a1c24', left + 41 + step, top + 32 + Math.sin((step / 23) * Math.PI) * 5, 1, 2)
  }
}

function drawPanel(ctx: Ctx): void {
  const { x, y, width: wide, height } = PANEL

  for (let step = 0; step < 20; step++) {
    fillRect(
      ctx,
      '#1c1e26',
      left + width + 2 + step,
      y + 34 + Math.sin((step / 19) * Math.PI) * 6 - step * 0.35,
      1,
      2,
    )
  }

  drawPanels(
    ctx,
    { left: x, top: y, width: wide, height },
    { color: '#7a7464', width: wide, height, seed: 9 },
  )

  fillEllipse(ctx, x + 6, y + 8, 4, 4, '#2a2a30')
  fillEllipse(ctx, x + 6, y + 8, 3, 3, '#d8d0b8')
  fillRect(ctx, '#a02832', x + 6, y + 6, 1, 3)
  fillRect(ctx, '#a02832', x + 13, y + 5, 5, 5)
  fillRect(ctx, '#d46a5a', x + 13, y + 5, 5, 1)

  const buttonOffsets = [3, 8, 13]

  for (const dx of buttonOffsets) {
    fillRect(ctx, '#2a2a30', x + dx, y + 16, 3, 5)
  }

  fillRect(ctx, '#d8d0b8', x + 3, y + 24, 14, 4)

  const scratchOffsets = [4, 8, 11]

  for (const dx of scratchOffsets) {
    fillRect(ctx, '#5a5248', x + dx, y + 25, 2, 1)
  }

  fillRect(ctx, '#1c1e26', x + wide / 2, y - 48, 2, 48)
}
