import { ROWS, TILE } from '../../constants'
import { SERVICE } from '../../level'
import { fillRect, noise } from '../../pixel'

type Ctx = CanvasRenderingContext2D

const LEFT = (SERVICE.left + 1) * TILE
const FLOOR = (ROWS - 2) * TILE
const COAT = { x: LEFT + 238, y: 112 }
const RADIO = { x: LEFT + 186, y: 90 }
const CALENDAR = { x: LEFT + 94, y: 102 }

export function drawServiceDetails(ctx: Ctx): void {
  fillRect(ctx, '#c0a080', CALENDAR.x, CALENDAR.y, 11, 13)
  fillRect(ctx, '#c03a30', CALENDAR.x, CALENDAR.y, 11, 3)
  for (let i = 0; i < 9; i++) fillRect(ctx, i === 5 ? '#c03a30' : '#6a5a4a', CALENDAR.x + 2 + (i % 3) * 3, CALENDAR.y + 5 + Math.floor(i / 3) * 3, 1, 1)
  fillRect(ctx, '#8a909a', COAT.x - 5, COAT.y - 2, 11, 1)
  for (let row = 0; row < 20; row++) fillRect(ctx, row === 11 ? '#f0f0c0' : '#d87a2a', COAT.x - 3 - Math.min(2, Math.floor(row / 3)), COAT.y + row, 7 + Math.min(4, Math.floor(row / 3) * 2), 1)
  fillRect(ctx, '#8a4a1a', COAT.x, COAT.y + 2, 1, 18)
  fillRect(ctx, '#2a2e36', LEFT + 196, FLOOR - 1, 9, 1)
}

export function drawServiceFloor(ctx: Ctx): void {
  const { x, y } = RADIO
  fillRect(ctx, '#7a3a34', x, y, 15, 6)
  fillRect(ctx, '#a85a50', x, y, 15, 1)
  fillRect(ctx, '#20181a', x + 2, y + 2, 5, 3)
  fillRect(ctx, '#c8ccd4', x + 13, y - 7, 1, 7)
}

export function drawServiceDetailLife(ctx: Ctx, clock: number): void {
  for (let i = 0; i < 3; i++) {
    const height = 1 + Math.floor(noise(Math.floor(clock * 7) + i * 11) * 3)
    fillRect(ctx, '#5aff9a', RADIO.x + 8 + i * 2, RADIO.y + 5 - height, 1, height)
  }
}
