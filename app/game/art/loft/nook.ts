import { fillEllipse, fillRect } from '../../pixel'
import { drawCrab } from './crabs'
import { NOOK } from './layout'
import { drawBox, drawFloorShadow, drawLine, fillShape, recede, vanishingX, type Spot } from './perspective'
import { drawCable, drawPipe, IRON } from './props'

type Ctx = CanvasRenderingContext2D

const BED_FLOOR = 151
const BED_DEPTH = 0.2

export function drawNook(ctx: Ctx): void {
  const { x } = NOOK
  drawClothes(ctx, x + 72)
  drawPosters(ctx, x)
  drawRug(ctx, x + 36)
  drawBed(ctx, x)
  drawBedside(ctx)
  drawFridge(ctx, x + 104)
  drawCurtain(ctx, x - 11)
}

function drawPosters(ctx: Ctx, x: number): void {
  for (const [dx, y, width, height, paper, ink] of [[14, 98, 12, 16, '#c8502e', '#ffd9a8'], [30, 102, 10, 12, '#234a6a', '#8ad0e0'], [44, 97, 9, 13, '#d8cdb4', '#5a4a5e']] as const) {
    fillRect(ctx, 'rgba(0,0,0,.35)', x + dx + 1, y + 1, width, height)
    fillRect(ctx, paper, x + dx, y, width, height)
    fillEllipse(ctx, x + dx + width / 2, y + height / 2 - 1, 3, 3, ink)
    fillRect(ctx, ink, x + dx + 2, y + height - 3, width - 4, 1)
  }
}

function drawRug(ctx: Ctx, x: number): void {
  fillEllipse(ctx, x, 154, 42, 6, '#4a2034')
  fillEllipse(ctx, x, 154, 39, 5, '#8a3a48')
  fillEllipse(ctx, x, 154, 30, 4, '#c87a5a')
  fillEllipse(ctx, x, 154, 25, 3, '#5a2a40')
}

function drawBed(ctx: Ctx, x: number): void {
  const frame = { x, top: 145, width: 48, bottom: BED_FLOOR, depth: BED_DEPTH }
  const mattress = { x: x + 1, top: 139, width: 46, bottom: 145, depth: BED_DEPTH - 0.02 }
  const vanish = vanishingX(x)
  const onBed = (dx: number, depth: number): Spot => recede({ x: x + dx, y: mattress.top }, depth, vanish)
  drawFloorShadow(ctx, frame, 8)
  drawBox(ctx, frame, { front: '#8a6640', side: '#52391f', lid: '#a88256' })
  for (const dx of [3, 26]) fillRect(ctx, '#5a3f26', x + dx, 147, 19, 3)
  for (const dx of [10, 33]) fillRect(ctx, '#d0ac7a', x + dx, 148, 4, 1)
  drawBox(ctx, mattress, { front: '#ccd4d8', side: '#8a969e', lid: '#dfe6e8' })
  fillShape(ctx, [onBed(15, 0), onBed(15, 0.19), onBed(47, 0.19), onBed(47, 0)], '#4f93ae', '#33687f')
  for (const dx of [22, 30, 38]) drawLine(ctx, onBed(dx, 0), onBed(dx, 0.19), '#28566c')
  drawLine(ctx, onBed(15, 0.1), onBed(47, 0.1), '#28566c')
  for (let dx = 0; dx < 32; dx++) {
    const length = 6 + Math.round(Math.sin(dx * 0.7) * 1.1)
    fillRect(ctx, dx % 7 < 2 ? '#234a5e' : '#33687f', x + 15 + dx, mattress.top, 1, length)
  }
  drawLine(ctx, onBed(15, 0), onBed(47, 0), '#7ab8ce')
  drawBox(ctx, { x: x + 4, top: 135, width: 9, bottom: 138, depth: 0.12 }, { front: '#e8ecec', side: '#aab6bc', lid: '#ffffff' })
  drawCrab(ctx, x + 22, 137, 'orange')
}

function drawBedside(ctx: Ctx): void {
  const { x, y } = NOOK.lamp
  const box = { x: x - 7, top: 142, width: 14, bottom: BED_FLOOR, depth: 0.17 }
  drawFloorShadow(ctx, box, 6)
  drawBox(ctx, box, { front: '#8a6640', side: '#52391f', lid: '#c09a68' })
  fillRect(ctx, '#5a3f26', x - 5, 145, 10, 1)
  fillRect(ctx, '#e0c088', x - 1, 147, 3, 1)
  fillRect(ctx, '#d8b070', x, y + 4, 1, 8)
  fillRect(ctx, '#7a5a34', x - 2, 139, 5, 1)
  for (let row = 0; row < 6; row++) fillRect(ctx, row > 3 ? '#ffe8b8' : '#ffd694', x - 2 - Math.floor(row / 2), y - 1 + row, 5 + Math.floor(row / 2) * 2, 1)
  fillRect(ctx, '#a83a3a', x + 3, 140, 4, 1)
  fillRect(ctx, '#d8d0b8', x + 3, 139, 4, 1)
}

function drawClothes(ctx: Ctx, x: number): void {
  drawFloorShadow(ctx, { x, width: 28, bottom: 148, depth: 0.12 }, 4)
  drawPipe(ctx, x, 112, 36, 2, IRON, true)
  drawPipe(ctx, x + 26, 112, 36, 2, IRON, true)
  fillRect(ctx, '#7a8c9a', x, 112, 28, 1)
  for (const [i, [cloth, shade, length]] of ([['#26425e', '#182c42', 17], ['#c0583a', '#7e3422', 14], ['#4a5a4c', '#2e3a32', 19], ['#b8b0a0', '#7c766c', 15], ['#3a2c4a', '#241a32', 18]] as const).entries()) {
    const left = x + 4 + i * 4
    fillRect(ctx, cloth, left, 114, 4, length)
    fillRect(ctx, shade, left + 3, 115, 1, length - 1)
  }
  fillRect(ctx, '#d8dcdc', x + 4, 145, 6, 3)
  fillRect(ctx, '#c0583a', x + 12, 146, 6, 2)
}

function drawFridge(ctx: Ctx, x: number): void {
  const box = { x, top: 132, width: 13, bottom: BED_FLOOR, depth: 0.18 }
  drawFloorShadow(ctx, box, 6)
  drawBox(ctx, box, { front: '#bccccf', side: '#75868f', lid: '#e8f2f2' })
  fillRect(ctx, '#7c8c94', x, 138, 13, 1)
  fillRect(ctx, '#4a5a62', x + 10, 140, 1, 5)
  fillRect(ctx, '#c0583a', x + 3, 142, 2, 2)
  fillRect(ctx, '#2a343c', x + 1, 124, 6, 5)
  fillRect(ctx, '#8aa0ac', x + 1, 124, 6, 1)
  fillRect(ctx, '#2a343c', x + 7, 125, 2, 1)
}

function drawCurtain(ctx: Ctx, x: number): void {
  drawCable(ctx, { x, y: 84 }, { x: NOOK.x + 128, y: 84 }, 0, '#8a98a4')
  for (let dx = 0; dx < 20; dx++) {
    const fold = Math.sin(dx * 1.1)
    const length = 62 + Math.round(fold * 1.4)
    fillRect(ctx, fold > 0.4 ? '#8a5a62' : fold > -0.3 ? '#6a3e4c' : '#45263a', x + dx, 85, 1, length)
  }
  fillRect(ctx, '#c08a64', x, 128, 20, 1)
}
