import { drawText, fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../../constants'
import { drawLooseWire } from '../looseWire'
import { drawTapeRoomFurniture } from '../tapeRoom/furniture'
import { drawTapeRoomLife } from '../tapeRoom/life'
import { drawDrip } from './drip'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const TICKER = { x: 2658, y: 113, width: 44, height: 11, speed: 15 }
const MESSAGE = 'DAYS WITHOUT NPM SUPPLY CHAIN ATTACK'
const COUNT_WIDTH = 9

const COIL = [
  { left: -5, width: 11, color: '#6aa0f4' },
  { left: -6, width: 13, color: '#1c3f86' },
  { left: -6, width: 13, color: '#4a86e8' },
  { left: -6, width: 13, color: '#1c3f86' },
  { left: -6, width: 25, color: '#3a7ae0' },
]

const LEAK = { x: 2870, from: 60, to: FLOOR, period: 2.7, color: '#7ab4d0' }

export function drawServerDetails(ctx: Ctx): void {
  const { x, y, width, height } = TICKER

  const mountOffsets = [6, width - 8]

  for (const dx of mountOffsets) {
    fillRect(ctx, '#5a606c', x + dx, y - 3, 2, 3)
  }

  fillRect(ctx, '#6a7080', x, y, width, height)
  fillRect(ctx, '#9aa2b2', x, y, width, 1)
  fillRect(ctx, '#0a0b10', x + 1, y + 1, width - 2, height - 2)
}

export function drawServerFloor(ctx: Ctx): void {
  drawTapeRoomFurniture(ctx)
  fillRect(ctx, '#5a8aa8', LEAK.x - 9, FLOOR, 19, 1)
  drawCableCoil(ctx, 2772)
  drawToolbox(ctx, 2936)
}

function drawCableCoil(ctx: Ctx, x: number): void {
  const top = FLOOR - COIL.length

  fillRect(ctx, 'rgba(8,4,12,.5)', x - 7, FLOOR, 30, 1)
  COIL.forEach(({ left, width, color }, row) => fillRect(ctx, color, x + left, top + row, width, 1))
  fillRect(ctx, '#14202e', x - 1, top, 2, COIL.length)
  fillRect(ctx, '#e8ecf0', x + 19, FLOOR - 2, 3, 2)
}

function drawToolbox(ctx: Ctx, x: number): void {
  fillRect(ctx, '#d04030', x, FLOOR - 7, 14, 7)
  fillRect(ctx, '#ff7060', x, FLOOR - 7, 14, 1)
  fillRect(ctx, '#20242c', x + 4, FLOOR - 10, 6, 1)

  const latchOffsets = [4, 9]

  for (const dx of latchOffsets) {
    fillRect(ctx, '#20242c', x + dx, FLOOR - 9, 1, 2)
  }

  fillRect(ctx, '#e8ecf0', x + 6, FLOOR - 5, 2, 2)
}

export function drawServerLife(ctx: Ctx, clock: number): void {
  drawTicker(ctx, clock)
  drawDrip(ctx, LEAK, clock)
  drawTapeRoomLife(ctx, clock)
  drawLooseWire(ctx, clock)
}

function drawTicker(ctx: Ctx, clock: number): void {
  const { x, y, width, height, speed } = TICKER
  const left = x + COUNT_WIDTH
  const space = width - COUNT_WIDTH - 2
  const travel = MESSAGE.length * 4 + space

  drawText(ctx, '0', x + 3, y + 3, '#ff5040')
  fillRect(ctx, '#2a2e38', left - 1, y + 1, 1, height - 2)
  ctx.save()
  ctx.beginPath()
  ctx.rect(left + 1, y + 1, space, height - 2)
  ctx.clip()
  drawText(ctx, MESSAGE, left + 1 + space - Math.floor((clock * speed) % travel), y + 3, '#c89a3a')
  ctx.restore()
}
