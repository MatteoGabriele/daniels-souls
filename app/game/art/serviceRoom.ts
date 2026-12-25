import { SERVICE_BELT } from '../belts'
import { addGlow, fillEllipse, fillRect, noise } from '../pixel'
import { drawBelt, drawBeltLife, drawHatch } from './belt'
import { drawCage } from './serviceCage'
import { drawServiceFurniture } from './serviceFurniture'
import { BENCH_LAMP, LEAK_X, ROOM, SHAFT, WALL_LAMP } from './serviceLayout'
import { drawServiceProps, drawServicePropsLife } from './serviceProps'
import { drawWeb } from './webs'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP, back: BACK, floor: FLOOR, side: SIDE } = ROOM
const CENTER = (LEFT + RIGHT) / 2
const DEPTH = FLOOR - BACK
const BULB_Y = TOP + 24
const FUSE_BOX = { x: LEFT + 31, y: 96 }
const PILLARS = [LEFT + 80, LEFT + 218]
const HOLES = [{ x: LEFT + 13, y: 98, width: 14 }, { x: LEFT + 112, y: 54, width: 17 }, { x: LEFT + 314, y: 53, width: 13 }]
export const SERVICE_BULBS = [LEFT + 52, LEFT + 148, LEFT + 246]

export function drawServiceRoom(ctx: Ctx): void {
  drawBackWall(ctx)
  drawFloor(ctx)
  drawSideWalls(ctx)
  for (const x of PILLARS) drawPillar(ctx, x)
  drawPipes(ctx)
  drawFuseBox(ctx)
  drawCage(ctx)
  drawShaftSide(ctx)
  drawServiceFurniture(ctx)
  drawServiceProps(ctx)
  drawBelt(ctx, SERVICE_BELT, TOP)
  drawHatch(ctx, LEFT, SERVICE_BELT.y)
  drawHatch(ctx, SERVICE_BELT.right, SERVICE_BELT.y)
  drawWeb(ctx, { x: LEFT, y: TOP, side: 1, down: 1, size: 26 })
  drawWeb(ctx, { x: RIGHT - 1, y: TOP, side: -1, down: 1, size: 22 })
}

function drawBackWall(ctx: Ctx): void {
  fillRect(ctx, '#4a4e54', LEFT, TOP, RIGHT - LEFT, BACK - TOP)
  for (let y = TOP; y < BACK; y += 10) {
    fillRect(ctx, '#3e4248', LEFT, y, RIGHT - LEFT, 1)
    for (let x = LEFT + ((y / 10) % 2) * 9; x < RIGHT; x += 18) fillRect(ctx, '#3e4248', x, y, 1, 10)
  }
  fillRect(ctx, '#33503f', LEFT, BACK - 32, RIGHT - LEFT, 32)
  fillRect(ctx, '#4a6e58', LEFT, BACK - 33, RIGHT - LEFT, 1)
  for (let i = 0; i < 34; i++) fillRect(ctx, i % 2 ? '#5a5e64' : '#2a3a32', LEFT + noise(i) * (RIGHT - LEFT), BACK - noise(i + 50) * 46, 2 + noise(i + 90) * 5, 1)
  for (const { x, y, width } of HOLES) drawBareBrick(ctx, x, y, width)
  fillRect(ctx, '#22262a', LEFT, BACK - 3, RIGHT - LEFT, 3)
}

function drawBareBrick(ctx: Ctx, x: number, y: number, width: number): void {
  for (let row = 0; row < 4; row++) {
    const inset = Math.round(noise(x + row) * 4)
    fillRect(ctx, '#7a4a3c', x + inset, y + row * 3, width - inset, 2)
    fillRect(ctx, '#38241f', x + inset, y + row * 3 + 2, width - inset, 1)
    fillRect(ctx, '#38241f', x + 5 + (row % 2) * 3, y + row * 3, 1, 2)
  }
}

function drawFloor(ctx: Ctx): void {
  for (let row = 0; row < DEPTH; row++) fillRect(ctx, row < 3 ? '#3c4046' : row < 7 ? '#4a4e56' : '#565a64', LEFT, BACK + row, RIGHT - LEFT, 1)
  for (let front = LEFT; front <= RIGHT; front += 24) {
    for (let row = 0; row < DEPTH; row++) fillRect(ctx, '#30343a', CENTER + (front - CENTER) * (0.88 + (row / DEPTH) * 0.12), BACK + row, 1, 1)
  }
  fillRect(ctx, '#30343a', LEFT, BACK + 4, RIGHT - LEFT, 1)
}

function drawSideWalls(ctx: Ctx): void {
  for (let i = 0; i < SIDE; i++) {
    const bottom = FLOOR - Math.round((i / SIDE) * DEPTH)
    for (const x of [LEFT + i, RIGHT - 1 - i]) {
      fillRect(ctx, '#34383e', x, TOP, 1, bottom - TOP)
      fillRect(ctx, '#263c30', x, bottom - 33, 1, 33)
    }
  }
}

function drawPillar(ctx: Ctx, x: number): void {
  fillRect(ctx, '#5c6068', x, TOP, 9, BACK + 2 - TOP)
  fillRect(ctx, '#747882', x, TOP, 1, BACK + 2 - TOP)
  fillRect(ctx, '#34383e', x + 9, TOP, 3, BACK - TOP)
  fillRect(ctx, '#3f5e4c', x, BACK - 30, 9, 32)
}

function drawShaftSide(ctx: Ctx): void {
  const { left, side, top } = SHAFT
  for (let i = 0; i < side; i++) {
    const bottom = BACK + Math.round((i / side) * DEPTH)
    fillRect(ctx, '#262932', left - side + i, top, 1, bottom - top)
    for (let y = top + 14; y < bottom - 20; y += 28) fillRect(ctx, '#1c1f26', left - side + i, y, 1, 1)
  }
  fillRect(ctx, 'rgba(0,0,0,.3)', left + 48, top, 6, BACK - top)
}

function drawPipes(ctx: Ctx): void {
  for (const [i, color] of ['#8a5a3a', '#6a7480'].entries()) {
    const y = TOP + 5 + i * 8
    fillRect(ctx, 'rgba(0,0,0,.3)', LEFT, y + 4, RIGHT - LEFT, 2)
    fillRect(ctx, color, LEFT, y, RIGHT - LEFT, 4)
    fillRect(ctx, 'rgba(255,255,255,.3)', LEFT, y, RIGHT - LEFT, 1)
    for (let x = LEFT + 26 + i * 14; x < RIGHT; x += 60) fillRect(ctx, '#33373e', x, y - 1, 4, 6)
  }
  fillRect(ctx, '#8a5a3a', LEAK_X, TOP + 9, 4, BACK + 2 - TOP - 9)
  fillRect(ctx, '#b07a52', LEAK_X, TOP + 9, 1, BACK + 2 - TOP - 9)
  fillEllipse(ctx, LEAK_X + 2, 92, 5, 5, '#a83a2e')
  fillEllipse(ctx, LEAK_X + 2, 92, 2, 2, '#4a4e54')
}

function drawFuseBox(ctx: Ctx): void {
  const { x, y } = FUSE_BOX
  for (const dx of [5, 13]) fillRect(ctx, '#22262c', x + dx, TOP + 17, 2, y - TOP - 17)
  fillRect(ctx, '#22262c', x - 1, y - 1, 24, 28)
  fillRect(ctx, '#7a828c', x, y, 20, 26)
  fillRect(ctx, '#1a1e24', x + 3, y + 4, 14, 12)
  for (let i = 0; i < 6; i++) fillRect(ctx, i === 4 ? '#c8402e' : '#c8ccd4', x + 4 + (i % 3) * 4, y + 5 + Math.floor(i / 3) * 5, 2, 4)
  fillRect(ctx, '#e8c02a', x + 7, y + 18, 6, 5)
}

export function drawServiceLife(ctx: Ctx, clock: number): void {
  drawBeltLife(ctx, SERVICE_BELT, clock)
  drawServicePropsLife(ctx, clock)
  for (const [i, x] of SERVICE_BULBS.entries()) {
    const lit = i !== 1 || noise(Math.floor(clock * 5)) > 0.3
    fillRect(ctx, '#1a1c20', x, TOP, 1, BULB_Y - TOP)
    fillRect(ctx, '#33373e', x - 2, BULB_Y, 5, 2)
    fillRect(ctx, lit ? '#ffe6a8' : '#6a5a3a', x - 1, BULB_Y + 2, 3, 3)
    if (lit) addGlow(ctx, 'rgba(255,200,110,.4)', x, BULB_Y + 4, 22, 0.8)
  }
  addGlow(ctx, 'rgba(255,200,110,.4)', BENCH_LAMP.x + 3, BENCH_LAMP.y + 5, 14, 0.7)
  addGlow(ctx, 'rgba(255,190,100,.4)', WALL_LAMP.x, WALL_LAMP.y + 4, 18, 0.7)
  const fall = (clock * 0.7) % 1
  fillRect(ctx, '#9ad0e8', LEAK_X + 6, 98 + fall ** 2 * (FLOOR - 101), 1, 2)
  if (Math.floor(clock * 2) % 2) fillRect(ctx, '#ff5a4a', FUSE_BOX.x + 17, FUSE_BOX.y + 2, 1, 1)
}
