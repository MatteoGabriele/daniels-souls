import { ROWS, TILE } from '../constants'
import { SERVICE } from '../level'
import { addGlow, drawText, fillEllipse, fillRect, noise } from '../pixel'
import { drawWeb } from './webs'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const TOP = 2 * TILE
const LEFT = (SERVICE.left + 1) * TILE
const RIGHT = SERVICE.right * TILE
const BULB_Y = TOP + 24
const FUSE_BOX = { x: LEFT + 118, y: 98 }
const SHELF = { x: LEFT + 168, width: 54 }
const LEAK_X = LEFT + 84
export const SERVICE_BULBS = [LEFT + 52, LEFT + 148, LEFT + 246]

export function drawServiceRoom(ctx: Ctx): void {
  fillRect(ctx, '#4a4e54', LEFT, TOP, RIGHT - LEFT, FLOOR - TOP)
  for (let y = TOP; y < FLOOR; y += 10) {
    fillRect(ctx, '#3e4248', LEFT, y, RIGHT - LEFT, 1)
    for (let x = LEFT + ((y / 10) % 2) * 9; x < RIGHT; x += 18) fillRect(ctx, '#3e4248', x, y, 1, 10)
  }
  fillRect(ctx, '#33503f', LEFT, FLOOR - 36, RIGHT - LEFT, 36)
  fillRect(ctx, '#4a6e58', LEFT, FLOOR - 37, RIGHT - LEFT, 1)
  for (let i = 0; i < 34; i++) fillRect(ctx, i % 2 ? '#5a5e64' : '#2a3a32', LEFT + noise(i) * (RIGHT - LEFT), FLOOR - noise(i + 50) * 50, 2 + noise(i + 90) * 5, 1)
  drawPipes(ctx)
  drawFuseBox(ctx)
  drawShelf(ctx)
  drawText(ctx, 'MAINTENANCE', LEFT + 30, 90, '#c8b87a')
  drawWetFloorSign(ctx, LEFT + 46)
  drawMop(ctx, LEFT + 20)
  drawWeb(ctx, { x: LEFT, y: TOP, side: 1, down: 1, size: 26 })
  drawWeb(ctx, { x: RIGHT - 1, y: TOP, side: -1, down: 1, size: 22 })
}

function drawPipes(ctx: Ctx): void {
  for (const [i, color] of ['#8a5a3a', '#6a7480'].entries()) {
    const y = TOP + 5 + i * 8
    fillRect(ctx, color, LEFT, y, RIGHT - LEFT, 4)
    fillRect(ctx, 'rgba(255,255,255,.3)', LEFT, y, RIGHT - LEFT, 1)
    for (let x = LEFT + 26 + i * 14; x < RIGHT; x += 60) fillRect(ctx, '#33373e', x, y - 1, 4, 6)
  }
  fillRect(ctx, '#8a5a3a', LEAK_X, TOP + 9, 4, FLOOR - TOP - 9)
  fillRect(ctx, '#b07a52', LEAK_X, TOP + 9, 1, FLOOR - TOP - 9)
  fillEllipse(ctx, LEAK_X + 2, 92, 5, 5, '#a83a2e')
  fillEllipse(ctx, LEAK_X + 2, 92, 2, 2, '#4a4e54')
}

function drawFuseBox(ctx: Ctx): void {
  const { x, y } = FUSE_BOX
  fillRect(ctx, '#22262c', x - 1, y - 1, 22, 28)
  fillRect(ctx, '#7a828c', x, y, 20, 26)
  fillRect(ctx, '#1a1e24', x + 3, y + 4, 14, 12)
  for (let i = 0; i < 6; i++) fillRect(ctx, i === 4 ? '#c8402e' : '#c8ccd4', x + 4 + (i % 3) * 4, y + 5 + Math.floor(i / 3) * 5, 2, 4)
  fillRect(ctx, '#e8c02a', x + 7, y + 18, 6, 5)
  for (const dx of [5, 13]) fillRect(ctx, '#22262c', x + dx, TOP + 17, 2, y - TOP - 17)
}

function drawShelf(ctx: Ctx): void {
  const { x, width } = SHELF
  for (const post of [x, x + width - 2]) fillRect(ctx, '#8a909a', post, 96, 2, FLOOR - 96)
  for (const [row, y] of [112, 134, FLOOR - 4].entries()) {
    fillRect(ctx, '#a0a6b0', x, y, width, 2)
    for (let i = 0; i < 4; i++) {
      const height = 6 + Math.round(noise(row * 7 + i) * 7)
      const color = ['#5a6a8a', '#8a6a44', '#2e3238', '#7a4a3a'][(row + i) % 4] ?? '#5a6a8a'
      fillRect(ctx, color, x + 4 + i * 12, y - height, 9, height)
      fillRect(ctx, 'rgba(255,255,255,.22)', x + 4 + i * 12, y - height, 9, 1)
    }
  }
}

function drawWetFloorSign(ctx: Ctx, x: number): void {
  for (let row = 0; row < 13; row++) fillRect(ctx, '#e8b81a', x - 2 - Math.floor(row / 4), FLOOR - 13 + row, 5 + Math.floor(row / 4) * 2, 1)
  fillRect(ctx, '#1a1a1e', x, FLOOR - 10, 1, 4)
  fillRect(ctx, '#1a1a1e', x, FLOOR - 5, 1, 1)
}

function drawMop(ctx: Ctx, x: number): void {
  for (let i = 0; i < 32; i++) fillRect(ctx, '#a8845a', x + i * 0.2, FLOOR - 8 - i, 1, 1)
  fillRect(ctx, '#5a7a9a', x - 6, FLOOR - 10, 13, 10)
  fillRect(ctx, '#7a9aba', x - 7, FLOOR - 10, 15, 2)
}

export function drawServiceLife(ctx: Ctx, clock: number): void {
  for (const [i, x] of SERVICE_BULBS.entries()) {
    const lit = i !== 1 || noise(Math.floor(clock * 5)) > 0.3
    fillRect(ctx, '#1a1c20', x, TOP, 1, BULB_Y - TOP)
    fillRect(ctx, '#33373e', x - 2, BULB_Y, 5, 2)
    fillRect(ctx, lit ? '#ffe6a8' : '#6a5a3a', x - 1, BULB_Y + 2, 3, 3)
    if (lit) addGlow(ctx, 'rgba(255,200,110,.4)', x, BULB_Y + 4, 22, 0.8)
  }
  const fall = (clock * 0.7) % 1
  fillRect(ctx, '#9ad0e8', LEAK_X + 6, 98 + fall ** 2 * (FLOOR - 98), 1, 2)
  if (Math.floor(clock * 2) % 2) fillRect(ctx, '#ff5a4a', FUSE_BOX.x + 17, FUSE_BOX.y + 2, 1, 1)
}
