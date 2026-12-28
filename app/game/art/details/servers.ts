import { ROWS, TILE } from '../../constants'
import { drawText, fillEllipse, fillRect } from '../../pixel'
import type { World } from '../../world'
import { drawCornerLife } from '../adminCorner/life'
import { drawDraught } from '../draught'
import { drawDrip } from './drip'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const TICKER = { x: 2658, y: 113, width: 44, height: 11, speed: 15 }
const MESSAGE = 'DAYS WITHOUT NPM SUPPLY CHAIN ATTACK'
const COUNT_WIDTH = 9
const LEAK = { x: 2870, from: 60, to: FLOOR, period: 2.7, color: '#7ab4d0' }

export function drawServerDetails(ctx: Ctx): void {
  const { x, y, width, height } = TICKER
  for (const dx of [6, width - 8]) fillRect(ctx, '#5a606c', x + dx, y - 3, 2, 3)
  fillRect(ctx, '#6a7080', x, y, width, height)
  fillRect(ctx, '#9aa2b2', x, y, width, 1)
  fillRect(ctx, '#0a0b10', x + 1, y + 1, width - 2, height - 2)
}

export function drawServerFloor(ctx: Ctx): void {
  fillEllipse(ctx, LEAK.x, FLOOR, 9, 1, '#5a8aa8')
  drawCableCoil(ctx, 2772)
  drawToolbox(ctx, 2936)
}

function drawCableCoil(ctx: Ctx, x: number): void {
  for (const [half, height] of [[6, 5], [4, 3]] as const) {
    fillEllipse(ctx, x, FLOOR - height, half, 2, '#3a7ae0')
    fillEllipse(ctx, x, FLOOR - height, half - 2, 1, '#14202e')
  }
  fillRect(ctx, '#3a7ae0', x + 5, FLOOR - 1, 14, 1)
  fillRect(ctx, '#e8ecf0', x + 19, FLOOR - 2, 3, 2)
}

function drawToolbox(ctx: Ctx, x: number): void {
  fillRect(ctx, '#d04030', x, FLOOR - 7, 14, 7)
  fillRect(ctx, '#ff7060', x, FLOOR - 7, 14, 1)
  fillRect(ctx, '#20242c', x + 4, FLOOR - 10, 6, 1)
  for (const dx of [4, 9]) fillRect(ctx, '#20242c', x + dx, FLOOR - 9, 1, 2)
  fillRect(ctx, '#e8ecf0', x + 6, FLOOR - 5, 2, 2)
}

export function drawServerLife(ctx: Ctx, world: World): void {
  const { clock } = world
  drawTicker(ctx, clock)
  drawDrip(ctx, LEAK, clock)
  drawCornerLife(ctx, world)
  drawDraught(ctx, world)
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
