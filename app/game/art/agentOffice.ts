import { ROWS, TILE } from '../constants'
import { addGlow, drawText, fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface Desk {
  x: number
  y: number
  tie: string
  phase: number
}

const FLOOR = (ROWS - 2) * TILE
const ROOM = { left: 79 * TILE, right: 90 * TILE, top: 32 }
const UPPER_DESK_Y = 76
const LOWER_DESK_Y = 120
const SLAB_Y = 80
const DESK_PITCH = 21
const TIES = ['#00dc82', '#ff3a9a', '#ff9f40', '#7ab0ff']
const CODE = ['#3ae89a', '#7ab0ff', '#b48cff', '#e8e4dc']
const SUIT = '#24262e'
const SKIN = { face: '#c8916a', hand: '#7a5440' }
const TICKER_X = ROOM.right - 54

function rowOfDesks(y: number, offset: number, count: number, seed: number): Desk[] {
  return Array.from({ length: count }, (_, i) => ({
    x: ROOM.left + 12 + offset + i * DESK_PITCH,
    y,
    tie: TIES[(i + seed) % TIES.length] ?? '#00dc82',
    phase: (i * 7 + seed * 3) % 11,
  }))
}

const DESKS: Desk[] = [...rowOfDesks(UPPER_DESK_Y, 0, 8, 0), ...rowOfDesks(LOWER_DESK_Y, 10, 7, 2)]

export function drawAgentOffice(ctx: Ctx): void {
  const width = ROOM.right - ROOM.left
  fillRect(ctx, '#121622', ROOM.left, ROOM.top, width, FLOOR - ROOM.top)
  fillRect(ctx, '#0a0d16', ROOM.left, ROOM.top, width, 14)
  fillRect(ctx, '#0a0d16', TICKER_X, ROOM.top + 2, 48, 10)
  fillRect(ctx, '#3a3e4a', ROOM.left, SLAB_Y, width, 4)
  fillRect(ctx, '#5a5e6a', ROOM.left, SLAB_Y, width, 1)
  for (const desk of DESKS) drawWorkstation(ctx, desk)
  for (let x = ROOM.left; x <= ROOM.right; x += 44) fillRect(ctx, '#2a3040', x, ROOM.top, 1, FLOOR - ROOM.top)
  drawPullRequestStack(ctx, 81 * TILE + 2, 8 * TILE, 5)
  drawPullRequestStack(ctx, 87 * TILE - 2, 8 * TILE, 8)
}

function drawWorkstation(ctx: Ctx, { x, y, tie }: Desk): void {
  fillRect(ctx, SUIT, x - 5, y - 12, 11, 10)
  fillRect(ctx, '#d8dce4', x - 1, y - 12, 3, 1)
  fillRect(ctx, tie, x, y - 12, 1, 2)
  fillRect(ctx, '#14141a', x - 2, y - 18, 5, 2)
  fillRect(ctx, SKIN.face, x - 2, y - 16, 5, 4)
  fillRect(ctx, '#08080c', x - 2, y - 15, 5, 1)
  fillRect(ctx, '#5a5e6a', x + 3, y - 15, 1, 2)
  fillRect(ctx, '#2a2e38', x - 4, y - 10, 9, 8)
  fillRect(ctx, '#3a3e4a', x - 1, y - 2, 3, 2)
  fillRect(ctx, '#8a8e9a', x - 9, y, 18, 1)
  fillRect(ctx, '#3a3e48', x - 9, y + 1, 18, 3)
  fillRect(ctx, '#2a2e38', x - 8, y + 4, 1, FLOOR - y - 4)
  fillRect(ctx, '#2a2e38', x + 7, y + 4, 1, FLOOR - y - 4)
}

function drawPullRequestStack(ctx: Ctx, x: number, floor: number, sheets: number): void {
  for (let i = 0; i < sheets; i++) {
    const shift = (i * 3) % 2
    fillRect(ctx, i % 2 ? '#c8ccd4' : '#e8ecf0', x + shift, floor - 1 - i, 9, 1)
  }
  fillRect(ctx, '#3ae89a', x + 2, floor - sheets, 3, 1)
  fillRect(ctx, '#ff5370', x + 6, floor - sheets, 2, 1)
}

export function drawOfficeLife(ctx: Ctx, clock: number): void {
  for (const y of [ROOM.top + 15, SLAB_Y + 5]) {
    for (let x = ROOM.left + 10; x < ROOM.right - 8; x += 30) fillRect(ctx, '#6a82a0', x, y, 12, 1)
    addGlow(ctx, 'rgba(120,160,220,.18)', (ROOM.left + ROOM.right) / 2, y + 14, 70, 0.6)
  }
  for (const desk of DESKS) drawScreen(ctx, desk, clock)
  drawText(ctx, 'NONSTOP', ROOM.left + 20, ROOM.top + 2, '#d8f0ff', 2)
  addGlow(ctx, 'rgba(90,200,255,.3)', ROOM.left + 48, ROOM.top + 7, 34, 0.6)
  const opened = 9000 + Math.floor(clock * 3)
  drawText(ctx, `PRS ${opened}`, TICKER_X + 4, ROOM.top + 4, '#3ae89a')
}

function drawScreen(ctx: Ctx, desk: Desk, clock: number): void {
  const left = desk.x - 3
  const top = desk.y - 9
  fillRect(ctx, '#0c1a2a', left, top, 7, 6)
  const scroll = Math.floor(clock * 4 + desk.phase)
  for (let line = 0; line < 3; line++) {
    const index = scroll + line
    const length = 2 + ((index * 5 + desk.phase) % 5)
    const indent = (index * 3) % 3
    fillRect(ctx, CODE[(index + desk.phase) % CODE.length] ?? '#3ae89a', left + indent, top + 1 + line * 2, Math.min(length, 7 - indent), 1)
  }
  const tap = Math.floor(clock * 10 + desk.phase) % 2
  fillRect(ctx, SKIN.hand, desk.x - 6, desk.y - 3 - tap, 2, 1)
  fillRect(ctx, SKIN.hand, desk.x + 5, desk.y - 4 + tap, 2, 1)
  fillRect(ctx, CODE[desk.phase % CODE.length] ?? '#3ae89a', desk.x - 1 + (scroll % 2), desk.y - 15, 1, 1)
}
