import { fillRect, noise } from '../../pixel'
import { ROOM, SHELF } from '../serviceLayout'
import { drawServicePackages } from '../servicePackages'

type Ctx = CanvasRenderingContext2D

const LEFT = ROOM.left
const COAT = { x: LEFT + 238, y: 106 }
const RADIO = { x: SHELF.x + 14, y: SHELF.top - 6 }
const CALENDAR = { x: LEFT + 231, y: 85 }

export function drawServiceDetails(ctx: Ctx): void {
  fillRect(ctx, '#c0a080', CALENDAR.x, CALENDAR.y, 11, 13)
  fillRect(ctx, '#c03a30', CALENDAR.x, CALENDAR.y, 11, 3)
  for (let i = 0; i < 9; i++) fillRect(ctx, i === 5 ? '#c03a30' : '#6a5a4a', CALENDAR.x + 2 + (i % 3) * 3, CALENDAR.y + 5 + Math.floor(i / 3) * 3, 1, 1)
  fillRect(ctx, '#8a909a', COAT.x - 13, COAT.y - 2, 27, 1)
  for (const dx of [-10, 11]) fillRect(ctx, '#c8ccd4', COAT.x + dx, COAT.y - 1, 1, 3)
  for (let row = 0; row < 20; row++) fillRect(ctx, row === 11 ? '#f0f0c0' : '#d87a2a', COAT.x - 3 - Math.min(2, Math.floor(row / 3)), COAT.y + row, 7 + Math.min(4, Math.floor(row / 3) * 2), 1)
  fillRect(ctx, '#8a4a1a', COAT.x, COAT.y + 2, 1, 18)
}

export function drawServiceFloor(ctx: Ctx): void {
  const { x, y } = RADIO
  fillRect(ctx, '#7a3a34', x, y, 15, 6)
  fillRect(ctx, '#a85a50', x, y, 15, 1)
  fillRect(ctx, '#20181a', x + 2, y + 2, 5, 3)
  fillRect(ctx, '#c8ccd4', x + 13, y - 7, 1, 7)
  drawServicePackages(ctx)
}

export function drawServiceDetailLife(ctx: Ctx, clock: number): void {
  for (let i = 0; i < 3; i++) {
    const height = 1 + Math.floor(noise(Math.floor(clock * 7) + i * 11) * 3)
    fillRect(ctx, '#5aff9a', RADIO.x + 8 + i * 2, RADIO.y + 5 - height, 1, height)
  }
}
