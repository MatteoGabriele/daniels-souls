import { drawText, fillEllipse, fillRect, scaleColor } from '#engine/pixel'
import { ROOM } from '../serviceLayout'
import { AUDIT, CONSOLE, TIN } from './layout'
import { drawPlate } from './plating'

type Ctx = CanvasRenderingContext2D

const { x: X, top: TOP } = CONSOLE
const LAMPS = ['#e85040', '#e8b040', '#50d890', '#e8b040']

export function drawConsole(ctx: Ctx): void {
  fillRect(ctx, 'rgba(0,0,0,.45)', X + 2, ROOM.floor - 5, 54, 2)

  const ventOffsets = [8, 14, 20]

  for (const dx of ventOffsets) {
    fillRect(ctx, '#1a2026', X + dx, ROOM.top + 21, 2, 51)
  }

  drawPanel(ctx)

  for (let i = 0; i < 5; i++) {
    fillRect(ctx, scaleColor('#6e7e8a', 1.2 - i * 0.12), X - i / 2, TOP + i, 54 + i, 1)
  }

  drawPlate(ctx, X + 2, TOP + 5, 50, 17, '#3c4850')

  const panelOffsets = [5, 21, 37]

  for (const dx of panelOffsets) {
    drawPlate(ctx, X + dx, TOP + 8, 13, 11, '#46535e')
  }

  drawTin(ctx)
  drawAudit(ctx)
}

function drawPanel(ctx: Ctx): void {
  drawPlate(ctx, X + 2, TOP - 28, 50, 28, '#4e5c66')
  fillRect(ctx, '#0a1012', X + 5, TOP - 25, 17, 12)

  LAMPS.forEach((color, i) => {
    const x = X + 26 + i * 7

    fillEllipse(ctx, x, TOP - 20, 3, 3, '#535c64')
    fillEllipse(ctx, x, TOP - 20, 2, 2, '#d8d0b4')
    fillRect(ctx, '#a02430', x, TOP - 21, 1, 2)
    fillRect(ctx, color, x, TOP - 14, 1, 1)
  })

  for (let i = 0; i < 9; i++) {
    fillRect(ctx, '#1c242a', X + 6 + i * 5, TOP - 9, 2, 5)

    const knobColor = i % 3 ? '#c8d4dc' : '#e06040'

    fillRect(ctx, knobColor, X + 6 + i * 5, TOP - 9 + ((i * 3) % 4), 2, 1)
  }
}

function drawTin(ctx: Ctx): void {
  const { x, y } = TIN

  fillRect(ctx, '#5a6a7a', x, y - 7, 8, 7)
  fillRect(ctx, '#8a9aaa', x + 1, y - 7, 2, 7)
  fillRect(ctx, '#a8b4c0', x, y - 7, 8, 1)
  fillRect(ctx, '#14161c', x + 2, y - 7, 4, 1)
  fillRect(ctx, '#c8b060', x - 5, y + 4, 17, 7)
  drawText(ctx, 'FUND', x - 4, y + 5, '#2a3a24')
}

function drawAudit(ctx: Ctx): void {
  const { x, y } = AUDIT

  drawPlate(ctx, x, y, 23, 20, '#5e6c76')
  drawText(ctx, 'AUDIT', x + 2, y + 3, '#e8e0c8')
  fillRect(ctx, '#0a0b0e', x + 2, y + 10, 19, 8)
}
