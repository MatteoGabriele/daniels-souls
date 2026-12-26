import { context2d, drawText, fillRect } from '../../pixel'
import { TANK } from './layout'

type Ctx = CanvasRenderingContext2D

const PAPER = { x: TANK.left + 9, y: 92, width: 28, height: 18 }
const SLIP = 8
const MARGIN = 6
const INK = '#23262e'
const TAPE = 'rgba(226,214,160,.8)'

let note: HTMLCanvasElement | undefined

export function drawTankNote(ctx: Ctx): void {
  note ??= bakeNote()
  for (let column = 0; column < note.width; column++) ctx.drawImage(note, column, 0, 1, note.height, PAPER.x - MARGIN + column, PAPER.y - MARGIN + Math.floor((column - MARGIN - 2) / SLIP), 1, note.height)
}

function bakeNote(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = PAPER.width + MARGIN * 2
  canvas.height = PAPER.height + MARGIN * 2
  const ctx = context2d(canvas)
  ctx.translate(MARGIN, MARGIN)
  const { width, height } = PAPER
  fillRect(ctx, 'rgba(4,20,32,.4)', 2, 2, width, height)
  fillRect(ctx, '#ece6d4', 0, 0, width, height)
  fillRect(ctx, '#cfc7b0', 0, height - 1, width, 1)
  fillRect(ctx, 'rgba(120,110,90,.25)', 0, 9, width, 1)
  for (let i = 0; i < 6; i++) {
    ctx.clearRect(width - 6 + i, height - 1 - i, 6 - i, i + 3)
    fillRect(ctx, '#b0a68c', width - 6 + i, height - 2 - i, 1, 2)
  }
  drawText(ctx, 'DO NOT', 3, 3, INK)
  drawText(ctx, 'TAP !', 3, 11, '#c02a22')
  for (let i = 0; i < 9; i++) fillRect(ctx, TAPE, -4 + i, 3 - Math.round(i * 0.7), 1, 4)
  for (let i = 0; i < 8; i++) fillRect(ctx, TAPE, width - 5 + i, -3 + Math.round(i * 0.5), 1, 4)
  return canvas
}
