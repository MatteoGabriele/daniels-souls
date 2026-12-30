import { BRICK, closeTone, drawDamp, drawRun, drawStreaks, layCourses } from '#engine/materials'
import { noise } from '#engine/math'
import { fillEllipse, fillRect, scaleColor } from '#engine/pixel'
import { FLOOR_Y } from '../constants'
import { BACK_DOOR_X, YARD_END, YARD_LEFT } from '../level'
import { drawBunting } from './hackProps'

type Ctx = CanvasRenderingContext2D

const WALL = { light: '#544c44', edge: '#3a342e' }
const ANNEX = { left: 0, top: 60, width: 96, height: FLOOR_Y - 60 }
const STONE = { body: '#5a5a64', light: '#6e6e7a', shade: '#44444c', edge: '#1c1a20' }
const BULB = '#ffd890'
const CANS = ['#00dc82', '#ff5370', '#7ab0ff', '#ffd84a']
const DOOR_X = BACK_DOOR_X - YARD_LEFT
export const GATE_X = YARD_END - 18

const ROUND_TOP = [2, 4, 5]

export function drawYard(ctx: Ctx): void {
  ctx.save()
  ctx.translate(YARD_LEFT, 0)
  drawAnnex(ctx)
  drawCypress(ctx, 122, FLOOR_Y)
  drawCypress(ctx, 214, FLOOR_Y)

  for (const [x, lean] of [
    [150, -1],
    [178, 1],
    [198, 0],
  ] as const) {
    drawOldGrave(ctx, x, FLOOR_Y, lean)
  }

  drawCross(ctx, 166, FLOOR_Y)
  drawFence(ctx, 136, 226)
  ctx.restore()
  drawGardenWall(ctx)
  drawBunting(ctx, YARD_LEFT + 20, GATE_X + 4, 62)
}

function drawAnnex(ctx: Ctx): void {
  drawAnnexWall(ctx)
  fillRect(ctx, '#2a1a12', DOOR_X - 9, FLOOR_Y - 30, 18, 30)
  fillRect(ctx, '#ffb860', DOOR_X - 7, FLOOR_Y - 28, 14, 28)
  fillRect(ctx, '#ffe2a0', DOOR_X - 5, FLOOR_Y - 26, 4, 26)
  fillRect(ctx, '#3a2a20', DOOR_X + 2, FLOOR_Y - 28, 5, 28)
  fillRect(ctx, WALL.edge, DOOR_X - 1, FLOOR_Y - 42, 2, 6)
  fillRect(ctx, BULB, DOOR_X - 1, FLOOR_Y - 36, 2, 2)
  fillRect(ctx, '#2a2020', 70, 82, 14, 10)
  fillRect(ctx, '#ffb860', 72, 84, 10, 6)
  drawCanCrates(ctx, 58, FLOOR_Y)
  drawRecyclingBin(ctx, 12, FLOOR_Y)
}

function drawAnnexWall(ctx: Ctx): void {
  const { left, top, width, height } = ANNEX

  layCourses(ctx, ANNEX, { ...BRICK, color: '#6e665b', seed: 17 })

  for (let dx = 0; dx < width; dx++) {
    const edge = 118 + Math.round(Math.sin(dx * 0.09) * 3 + noise(dx) * 2)

    fillRect(ctx, '#665e54', left + dx, edge, 1, FLOOR_Y - edge)
    fillRect(ctx, '#7a7166', left + dx, edge, 1, 1)
  }

  drawStreaks(ctx, { left, top: top + 2, width, height: 80 }, 14, 31, 0.3)
  drawDamp(ctx, '#48483a', left, FLOOR_Y, width, 2)
  drawRun(ctx, { x: 90, y: top, length: height, size: 3, color: '#5c3c2c', upright: true })
  fillRect(ctx, WALL.edge, left, top - 4, 100, 4)
  fillRect(ctx, WALL.light, left, top - 4, 100, 1)
}

function drawCanCrates(ctx: Ctx, x: number, floor: number): void {
  for (const [dx, dy] of [
    [0, 0],
    [14, 0],
    [6, -9],
  ] as const) {
    fillRect(ctx, '#2a3a5a', x + dx, floor - 9 + dy, 13, 9)
    fillRect(ctx, '#3a4c70', x + dx, floor - 9 + dy, 13, 1)
    fillRect(ctx, '#1a2440', x + dx, floor - 5 + dy, 13, 1)

    const posts = [0, 12]

    for (const post of posts) {
      fillRect(ctx, '#223050', x + dx + post, floor - 9 + dy, 1, 9)
    }

    fillRect(ctx, '#141c32', x + dx, floor - 1 + dy, 13, 1)

    for (let k = 0; k < 4; k++) {
      fillRect(
        ctx,
        CANS[(k + dx) % CANS.length] ?? '#fff',
        x + dx + 1 + k * 3,
        floor - 12 + dy,
        2,
        3,
      )

      fillRect(ctx, '#c8d0d8', x + dx + 1 + k * 3, floor - 12 + dy, 2, 1)
    }
  }
}

function drawRecyclingBin(ctx: Ctx, x: number, floor: number): void {
  for (let dx = 0; dx < 16; dx++) {
    fillRect(ctx, scaleColor('#2a4a7a', 1.12 - dx * 0.022), x + dx, floor - 16, 1, 16)
  }

  fillRect(ctx, '#1a3460', x - 1, floor - 18, 18, 3)
  fillRect(ctx, '#34588c', x - 1, floor - 18, 18, 1)

  for (let k = 3; k < 16; k += 4) {
    fillRect(ctx, '#1a3460', x + k, floor - 14, 1, 12)
  }

  fillRect(ctx, '#e8e4dc', x + 6, floor - 11, 4, 4)

  for (let k = 0; k < 4; k++) {
    fillRect(ctx, CANS[k] ?? '#fff', x + 2 + k * 4, floor - 21, 2, 3)
  }
}

function drawCypress(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#2a1a12', x - 1, floor - 8, 3, 8)

  for (let i = 0; i < 52; i++) {
    const half = Math.round(Math.sin((i / 52) * Math.PI) * 7 + 1)

    for (let dx = -half; dx <= half; dx++) {
      const pick = noise(i * 13 + dx * 5 + x) - dx * 0.04
      const darkLeaf = pick < 0.2 ? '#0f2018' : '#14281e'

      const leafColor = pick > 0.72 ? '#1c3426' : darkLeaf

      fillRect(ctx, leafColor, x + dx, floor - 8 - i, 1, 1)
    }
  }
}

function drawOldGrave(ctx: Ctx, x: number, floor: number, lean: number): void {
  fillEllipse(ctx, x, floor - 1, 8, 2, '#2a1c12')

  for (let row = 0; row < 12; row++) {
    const half = ROUND_TOP[row] ?? 5
    const shift = Math.round((lean * (12 - row)) / 6)

    fillRect(ctx, STONE.edge, x - half - 1 + shift, floor - 14 + row, half * 2 + 2, 1)

    fillRect(
      ctx,
      closeTone(STONE.body, noise(x + row * 3) * 0.6),
      x - half + shift,
      floor - 14 + row,
      half * 2,
      1,
    )

    fillRect(ctx, STONE.light, x - half + shift, floor - 14 + row, 1, 1)

    if (row === 5 || row === 7) {
      const stoneWidth = row === 5 ? 6 : 4

      fillRect(ctx, STONE.shade, x - 3 + shift, floor - 14 + row, stoneWidth, 1)
    }
  }
}

function drawCross(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, STONE.edge, x - 1, floor - 18, 3, 18)
  fillRect(ctx, STONE.edge, x - 5, floor - 14, 11, 3)
  fillRect(ctx, STONE.body, x, floor - 17, 1, 16)
  fillRect(ctx, STONE.body, x - 4, floor - 13, 9, 1)
}

function drawFence(ctx: Ctx, from: number, to: number): void {
  fillRect(ctx, '#1a1418', from, FLOOR_Y - 16, to - from, 1)
  fillRect(ctx, '#1a1418', from, FLOOR_Y - 6, to - from, 1)

  for (let x = from; x <= to; x += 5) {
    fillRect(ctx, '#1a1418', x, FLOOR_Y - 20, 1, 20)
    fillRect(ctx, '#2a2228', x, FLOOR_Y - 21, 1, 1)
  }
}

function drawGardenWall(ctx: Ctx): void {
  const left = GATE_X - 14

  layCourses(
    ctx,
    { left, top: FLOOR_Y - 64, width: YARD_END - left, height: 64 },
    { color: '#c8ccd4', width: 10, height: 6, shift: 5, joint: 0.72, seed: 23 },
  )

  fillRect(ctx, '#3a3e4a', left - 2, FLOOR_Y - 67, YARD_END - left + 2, 3)
  fillRect(ctx, '#6a7080', left - 2, FLOOR_Y - 67, YARD_END - left + 2, 1)
  fillRect(ctx, '#0e0810', GATE_X - 9, FLOOR_Y - 40, 18, 40)
  fillEllipse(ctx, GATE_X, FLOOR_Y - 40, 9, 6, '#0e0810')
  fillRect(ctx, '#ffc870', GATE_X - 6, FLOOR_Y - 40, 12, 40)
  fillEllipse(ctx, GATE_X, FLOOR_Y - 40, 6, 4, '#ffc870')
  fillRect(ctx, '#ffe6b0', GATE_X - 2, FLOOR_Y - 38, 4, 38)
  fillRect(ctx, '#3a2a20', GATE_X - 13, FLOOR_Y - 52, 3, 5)
  fillRect(ctx, BULB, GATE_X - 13, FLOOR_Y - 47, 3, 3)
}
