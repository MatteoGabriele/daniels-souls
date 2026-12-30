import { noise } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import { drawGauge } from '../details/gauge'
import { ROOM } from '../serviceLayout'
import { drawWeb } from '../webs'
import { CONSOLE, RADIO } from './layout'
import { drawPlate } from './plating'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, floor: FLOOR, top: TOP } = ROOM
const COAT = { x: LEFT + 85, y: 100, rows: 20 }
const EXTINGUISHER = { x: LEFT + 12, y: 112 }
const CLIPBOARD = { x: LEFT + 107, y: 122 }

export const PIPE_GAUGE = { x: LEFT + 152, y: 65 }

export function drawSmallThings(ctx: Ctx): void {
  drawExtinguisher(ctx)
  drawRadio(ctx)
  drawMug(ctx)
  drawCoat(ctx)
  drawClipboard(ctx)
  fillRect(ctx, '#7a858e', PIPE_GAUGE.x, 59, 1, 4)
  drawGauge(ctx, PIPE_GAUGE)
  drawFloorMarks(ctx)
  drawWeb(ctx, { x: LEFT, y: TOP + 16, side: 1, down: 1, size: 20 })
  drawWeb(ctx, { x: LEFT + 268, y: 58, side: -1, down: 1, size: 9 })
}

function drawExtinguisher(ctx: Ctx): void {
  const { x, y } = EXTINGUISHER

  drawPlate(ctx, x - 1, y - 8, 7, 6, '#8c2a24')
  fillRect(ctx, '#d8d0bc', x + 2, y - 7, 1, 3)
  fillRect(ctx, '#39444c', x - 1, y + 5, 7, 1)
  fillRect(ctx, '#7a1c1c', x, y + 2, 5, 13)
  fillRect(ctx, '#b0302a', x, y + 2, 3, 13)
  fillRect(ctx, '#d86a58', x + 1, y + 3, 1, 10)
  fillRect(ctx, '#c8bfa4', x + 1, y + 7, 3, 3)
  fillRect(ctx, '#20262a', x + 1, y, 4, 2)
  fillRect(ctx, '#20262a', x + 5, y + 1, 1, 8)
}

function drawRadio(ctx: Ctx): void {
  const { x, y } = RADIO

  fillRect(ctx, '#5c2a26', x, y, 15, 6)
  fillRect(ctx, '#90483e', x, y, 15, 1)
  fillRect(ctx, '#20181a', x + 2, y + 2, 5, 3)

  const grilleOffsets = [2, 4, 6]

  for (const dx of grilleOffsets) {
    fillRect(ctx, '#6a5a50', x + dx, y + 3, 1, 1)
  }

  fillRect(ctx, '#0c1410', x + 8, y + 2, 6, 3)

  for (let i = 0; i < 8; i++) {
    fillRect(ctx, '#a8b4bc', x + 12 + Math.floor(i / 3), y - 1 - i, 1, 1)
  }
}

function drawMug(ctx: Ctx): void {
  const x = CONSOLE.x + 28

  fillRect(ctx, '#b8b0a0', x, CONSOLE.top - 4, 4, 4)
  fillRect(ctx, '#d8d0c0', x, CONSOLE.top - 4, 4, 1)
  fillRect(ctx, '#8a8274', x + 4, CONSOLE.top - 3, 1, 2)
  fillRect(ctx, '#1e7a54', x + 1, CONSOLE.top - 2, 2, 1)
}

function drawCoat(ctx: Ctx): void {
  const { x, y, rows } = COAT

  fillRect(ctx, '#c8ccd4', x, y - 2, 1, 3)

  for (let row = 0; row < rows; row++) {
    const half = 3 + Math.min(2, Math.floor(row / 3))
    const isStripe = row === 11 || row === 12

    const clothColor = isStripe ? '#c8c89c' : '#b8641e'

    fillRect(ctx, clothColor, x - half, y + row, half * 2, 1)

    const shadeColor = isStripe ? '#8e8e6c' : '#7c3e14'

    fillRect(ctx, shadeColor, x + half - 2, y + row, 2, 1)

    if (row > 4) {
      const lightColor = isStripe ? '#e4e4b8' : '#d8823a'

      fillRect(ctx, lightColor, x - half, y + row, 1, 1)
    }
  }

  fillRect(ctx, '#5c2c10', x, y + 3, 1, rows - 3)

  const cuffOffsets = [-3, 2]

  for (const dx of cuffOffsets) {
    fillRect(ctx, '#7c3e14', x + dx, y + 15, 2, 1)
  }
}

function drawClipboard(ctx: Ctx): void {
  const { x, y } = CLIPBOARD

  fillRect(ctx, '#6a4c30', x, y, 8, 11)
  fillRect(ctx, '#b8b09a', x + 1, y + 2, 6, 8)
  fillRect(ctx, '#8a949c', x + 3, y, 2, 2)

  for (let i = 0; i < 3; i++) {
    const lineLength = 3 + Math.floor(noise(i + 2) * 2)

    fillRect(ctx, '#6c6656', x + 2, y + 3 + i * 2, lineLength, 1)
  }
}

function drawFloorMarks(ctx: Ctx): void {
  fillEllipse(ctx, LEFT + 200, FLOOR - 5, 11, 1, '#15181c')
  fillEllipse(ctx, LEFT + 206, FLOOR - 4, 6, 1, '#1a1f25')
  fillRect(ctx, '#5a7684', LEFT + 196, FLOOR - 5, 6, 1)

  for (let i = 0; i < 90; i++) {
    const markColor = i % 4 ? 'rgba(10,12,16,.4)' : 'rgba(120,68,38,.4)'

    fillRect(
      ctx,
      markColor,
      LEFT + noise(i + 930) * 310,
      FLOOR - 9 + noise(i + 960) * 8,
      1 + noise(i) * 5,
      1,
    )
  }
}
