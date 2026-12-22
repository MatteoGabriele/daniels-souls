import { ROWS, TILE } from '../constants'
import { arena } from '../level'
import { fillRect } from '../pixel'
import { drawLounger, drawPalm } from './props'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const COPING = FLOOR - 26
const LEFT = arena.left * TILE + 8
const RIGHT = (arena.right + 2) * TILE
export const DECK_CENTER = Math.round((arena.left + arena.right + 1) * TILE * 0.5)
export const DECK_SIGN_Y = 42
export const DECK_WATER_Y = COPING + 4
export const DECK_WATER = { left: LEFT + 4, right: RIGHT - 4 }
const WATER = { line: '#9ad0e0', top: '#1e5a78', body: '#123e5a', deep: '#0a2238' }
const CHROME = '#c8d0d8'
const BONE = '#e8e0cc'

export function drawPoolDeck(ctx: Ctx): void {
  for (const x of [LEFT + 6, DECK_CENTER - 96, DECK_CENTER + 120, RIGHT - 10]) drawPalm(ctx, x, COPING, 40)
  drawGateway(ctx)
  drawBackPool(ctx)
  drawDivingBoard(ctx, RIGHT - 70)
  for (const x of [LEFT + 60, DECK_CENTER + 40]) drawLadder(ctx, x)
  drawHacker(ctx, LEFT + 24, 'laptop')
  drawHacker(ctx, DECK_CENTER - 60, 'trophy')
  drawHacker(ctx, DECK_CENTER + 72, 'laptop')
}

function drawBackPool(ctx: Ctx): void {
  fillRect(ctx, '#e8f0f4', LEFT, COPING, RIGHT - LEFT, 4)
  fillRect(ctx, '#ffffff', LEFT, COPING, RIGHT - LEFT, 1)
  fillRect(ctx, WATER.top, LEFT + 4, COPING + 4, RIGHT - LEFT - 8, 6)
  fillRect(ctx, WATER.body, LEFT + 4, COPING + 10, RIGHT - LEFT - 8, 8)
  fillRect(ctx, WATER.deep, LEFT + 4, COPING + 18, RIGHT - LEFT - 8, FLOOR - COPING - 18)
  fillRect(ctx, WATER.line, LEFT + 4, COPING + 4, RIGHT - LEFT - 8, 1)
  for (let x = LEFT; x < RIGHT; x += 4) fillRect(ctx, x % 8 ? '#3a8ac0' : '#e8f0f4', x, FLOOR - 3, 4, 3)
  for (const x of [LEFT, RIGHT - 4]) fillRect(ctx, '#e8f0f4', x, COPING, 4, FLOOR - COPING)
}

function drawLadder(ctx: Ctx, x: number): void {
  for (const dx of [0, 6]) {
    fillRect(ctx, CHROME, x + dx, COPING - 6, 1, 18)
    fillRect(ctx, CHROME, x + dx - 2, COPING - 6, 3, 1)
  }
  for (const y of [COPING + 4, COPING + 8]) fillRect(ctx, CHROME, x, y, 7, 1)
}

function drawDivingBoard(ctx: Ctx, x: number): void {
  fillRect(ctx, '#e8e0d0', x + 14, COPING - 12, 12, 12)
  fillRect(ctx, '#b8b0a0', x + 14, COPING - 12, 12, 1)
  fillRect(ctx, '#5aa8d8', x - 22, COPING - 15, 44, 3)
  fillRect(ctx, '#9ad0f0', x - 22, COPING - 15, 44, 1)
  for (const dx of [28, 32]) fillRect(ctx, CHROME, x + dx, COPING - 22, 1, 22)
  for (let y = COPING - 20; y < COPING; y += 4) fillRect(ctx, CHROME, x + 28, y, 5, 1)
}

function drawGateway(ctx: Ctx): void {
  const half = 66
  for (const x of [DECK_CENTER - half, DECK_CENTER + half - 6]) {
    fillRect(ctx, '#c4c8d2', x, DECK_SIGN_Y + 12, 6, COPING - DECK_SIGN_Y - 12)
    fillRect(ctx, '#a4a8b4', x + 4, DECK_SIGN_Y + 12, 2, COPING - DECK_SIGN_Y - 12)
  }
  fillRect(ctx, '#3a3e4a', DECK_CENTER - half - 4, DECK_SIGN_Y - 6, half * 2 + 8, 4)
  fillRect(ctx, '#6a7080', DECK_CENTER - half - 4, DECK_SIGN_Y - 6, half * 2 + 8, 1)
  fillRect(ctx, '#0d1117', DECK_CENTER - half, DECK_SIGN_Y - 2, half * 2, 16)
  fillRect(ctx, '#30363d', DECK_CENTER - half, DECK_SIGN_Y - 2, half * 2, 1)
}

function drawHacker(ctx: Ctx, x: number, holds: 'laptop' | 'trophy'): void {
  drawLounger(ctx, x, COPING)
  fillRect(ctx, BONE, x + 2, COPING - 13, 4, 4)
  fillRect(ctx, '#0a0608', x + 2, COPING - 12, 4, 1)
  fillRect(ctx, BONE, x + 6, COPING - 8, 9, 1)
  for (let i = 0; i < 3; i++) fillRect(ctx, BONE, x + 7 + i * 2, COPING - 9, 1, 3)
  fillRect(ctx, BONE, x + 14, COPING - 9, 3, 1)
  if (holds === 'laptop') {
    fillRect(ctx, '#8a8e9a', x + 7, COPING - 10, 6, 1)
    fillRect(ctx, '#2a2e38', x + 7, COPING - 15, 1, 5)
    fillRect(ctx, '#9ad0ff', x + 8, COPING - 14, 1, 3)
    return
  }
  fillRect(ctx, '#ffd84a', x + 19, COPING - 9, 4, 3)
  fillRect(ctx, '#e0a82a', x + 20, COPING - 6, 2, 3)
  fillRect(ctx, '#e0a82a', x + 19, COPING - 3, 4, 3)
}
