import { ROWS, TILE } from '../../constants'
import { addGlow, drawSprite, drawText, fillRect, type SpriteRows } from '../../pixel'
import { CEILING_Y } from '../headquarters'
import { OFFICE_LEFT } from '../officeRoom'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
export const LOBBY_LAMP = { x: OFFICE_LEFT + 26, y: CEILING_Y + 22 }
const PORTRAIT: SpriteRows = ['..kkkk..', '.kkkkkk.', '.kssssk.', '.kgssgk.', '..ssss..', '.kwttwk.', 'kkwttwkk']
const PORTRAIT_COLORS = { k: '#22242e', s: '#f0c8a0', g: '#00c070', w: '#ffffff', t: '#c03040' }
const PORTRAITS = { x: OFFICE_LEFT + 6, y: 86, pitch: 14 }
const CAMERA = { x: 1114, y: CEILING_Y + 12 }
const MUG = { x: 970, y: 8 * TILE }
const VACUUM = { dock: 1168, reach: 70, speed: 9 }
const CLOCK = { x: 1306, y: 76 }

export function drawOfficeDetails(ctx: Ctx): void {
  drawText(ctx, 'OUR TEAM', OFFICE_LEFT + 11, PORTRAITS.y - 9, '#f0d8a8')
  for (let i = 0; i < 3; i++) {
    const x = PORTRAITS.x + i * PORTRAITS.pitch
    fillRect(ctx, '#c8a060', x - 1, PORTRAITS.y - 1, 12, 11)
    fillRect(ctx, '#8a98a8', x, PORTRAITS.y, 10, 9)
    drawSprite(ctx, PORTRAIT, PORTRAIT_COLORS, x + 1, PORTRAITS.y + 2)
  }
  fillRect(ctx, '#14100c', LOBBY_LAMP.x, CEILING_Y, 1, LOBBY_LAMP.y - CEILING_Y)
  for (let row = 0; row < 5; row++) fillRect(ctx, '#d8b070', LOBBY_LAMP.x - 3 - row, LOBBY_LAMP.y + row, 7 + row * 2, 1)
  drawExtinguisher(ctx, 1495)
  drawStickyNotes(ctx, 1303, 116)
  fillRect(ctx, '#9aa0ac', CLOCK.x - 4, CLOCK.y - 4, 8, 8)
  fillRect(ctx, '#e8ecf0', CLOCK.x - 3, CLOCK.y - 3, 6, 6)
  fillRect(ctx, '#3a3e4a', CAMERA.x - 1, CAMERA.y - 6, 3, 4)
}

function drawExtinguisher(ctx: Ctx, x: number): void {
  fillRect(ctx, '#e8ecf0', x, 118, 6, 5)
  fillRect(ctx, '#d02a30', x + 2, 119, 2, 3)
  fillRect(ctx, '#d02a30', x + 1, 129, 5, 11)
  fillRect(ctx, '#ff6a60', x + 1, 129, 1, 10)
  fillRect(ctx, '#20242c', x + 2, 126, 3, 3)
  fillRect(ctx, '#20242c', x, 127, 1, 7)
}

function drawStickyNotes(ctx: Ctx, x: number, y: number): void {
  for (const [dx, dy, color] of [[0, 0, '#ffd84a'], [3, 5, '#ff7ab0'], [0, 9, '#7ae8ff'], [3, 14, '#ffd84a']] as const) fillRect(ctx, color, x + dx, y + dy, 3, 3)
}

export function drawOfficeFloor(ctx: Ctx): void {
  fillRect(ctx, '#ffffff', MUG.x, MUG.y - 4, 4, 4)
  fillRect(ctx, '#ffffff', MUG.x + 4, MUG.y - 3, 1, 2)
  fillRect(ctx, '#00a864', MUG.x + 1, MUG.y - 3, 2, 1)
  fillRect(ctx, '#8a90a0', VACUUM.dock - 9, FLOOR - 7, 3, 7)
  for (const [x, height] of [[1398, 9], [1232, 9]] as const) {
    fillRect(ctx, '#6a707e', x, FLOOR - height, 7, height)
    fillRect(ctx, '#e8ecf0', x + 1, FLOOR - height - 2, 3, 2)
    fillRect(ctx, '#c8ccd4', x + 4, FLOOR - height - 1, 2, 1)
    fillRect(ctx, '#d8dce4', x + 10, FLOOR - 2, 2, 2)
  }
}

export function drawOfficeDetailLife(ctx: Ctx, clock: number, playerX: number): void {
  const { x, y } = LOBBY_LAMP
  fillRect(ctx, '#ffeec0', x - 5, y + 5, 11, 1)
  addGlow(ctx, 'rgba(255,206,130,.35)', x, y + 7, 28, 0.8)
  for (let i = 0; i < 3; i++) {
    const rise = (clock * 0.45 + i / 3) % 1
    ctx.globalAlpha = 0.45 * (1 - rise)
    fillRect(ctx, '#e8f0ff', MUG.x + 1 + Math.sin(rise * 6 + i), MUG.y - 5 - rise * 8, 1, 1)
  }
  ctx.globalAlpha = 1
  drawCamera(ctx, clock, playerX)
  drawVacuum(ctx, clock)
  fillRect(ctx, '#20242c', CLOCK.x, CLOCK.y - 2, 1, 3)
  const second = Math.floor(clock) * (Math.PI / 30)
  fillRect(ctx, '#c03040', CLOCK.x + Math.sin(second) * 2, CLOCK.y - Math.cos(second) * 2, 1, 1)
}

function drawCamera(ctx: Ctx, clock: number, playerX: number): void {
  const aim = Math.max(-1, Math.min(1, (playerX - CAMERA.x) / 60))
  const lens = CAMERA.x + Math.round(aim * 5)
  fillRect(ctx, '#7a8292', Math.min(lens, CAMERA.x) - 1, CAMERA.y - 2, Math.abs(lens - CAMERA.x) + 3, 3)
  fillRect(ctx, '#0a0c12', lens, CAMERA.y - 1 + Math.round(1 - Math.abs(aim)), 1, 1)
  if (Math.floor(clock * 1.2) % 2) fillRect(ctx, '#ff3a3a', CAMERA.x, CAMERA.y - 3, 1, 1)
}

function drawVacuum(ctx: Ctx, clock: number): void {
  const leg = VACUUM.reach / VACUUM.speed
  const time = clock % (leg * 2 + 6)
  const away = time < leg ? time : Math.max(0, leg * 2 - time)
  const x = Math.round(VACUUM.dock + away * VACUUM.speed)
  fillRect(ctx, '#3a3e4a', x - 5, FLOOR - 2, 10, 2)
  fillRect(ctx, '#5a606e', x - 4, FLOOR - 3, 8, 1)
  fillRect(ctx, away > 0 ? '#3ae89a' : '#ffb84a', x, FLOOR - 3, 1, 1)
}
