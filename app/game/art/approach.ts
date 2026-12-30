import { fillEllipse, fillRect } from '#engine/pixel'
import { ROWS, TILE } from '../constants'
import { DC_FRONT } from './dataCenterFront'

type Ctx = CanvasRenderingContext2D

const FLOOR = (ROWS - 2) * TILE
const FENCE = { left: DC_FRONT.left - 92, right: DC_FRONT.left - 2, height: 24, post: 18 }
const STEEL = { body: '#5a606c', light: '#8a92a4', mesh: '#3a404c' }
export const BOLLARDS = [DC_FRONT.left - 142, DC_FRONT.left - 100, DC_FRONT.left - 58]
const SPOOL = { x: DC_FRONT.left - 168, radius: 9 }

export function drawApproach(ctx: Ctx): void {
  drawFence(ctx)
  drawSpool(ctx)

  for (const x of BOLLARDS) {
    drawBollard(ctx, x)
  }
}

function drawFence(ctx: Ctx): void {
  const { left, right, height, post } = FENCE
  const top = FLOOR - height

  for (let y = 0; y < height; y++) {
    for (let x = left; x < right; x++) {
      if ((x + y) % 5 === 0 || (x - y + 200) % 5 === 0) {
        fillRect(ctx, STEEL.mesh, x, top + y, 1, 1)
      }
    }
  }

  fillRect(ctx, STEEL.light, left, top, right - left, 1)

  for (let x = left; x < right; x += post) {
    fillRect(ctx, STEEL.body, x, top - 3, 2, height + 3)
  }
}

function drawBollard(ctx: Ctx, x: number): void {
  fillRect(ctx, STEEL.body, x - 2, FLOOR - 11, 4, 11)
  fillRect(ctx, STEEL.light, x - 2, FLOOR - 11, 1, 11)
  fillRect(ctx, STEEL.mesh, x + 1, FLOOR - 11, 1, 11)
  fillRect(ctx, STEEL.mesh, x - 3, FLOOR - 1, 6, 1)
  fillRect(ctx, '#ffe2a8', x - 2, FLOOR - 9, 4, 2)
}

function drawSpool(ctx: Ctx): void {
  const { x, radius } = SPOOL
  const y = FLOOR - radius

  fillEllipse(ctx, x, y, radius, radius, '#6a4a30')

  const plankOffsets = [-6, -2, 3, 6]

  for (const dx of plankOffsets) {
    fillRect(ctx, '#553a26', x + dx, y - 5, 1, 11)
  }

  fillEllipse(ctx, x, y, radius - 2, radius - 2, '#4a3424')
  fillEllipse(ctx, x, y, radius - 4, radius - 4, '#14141a')

  for (const [dx, dy] of [
    [-3, -2],
    [2, -3],
    [3, 2],
    [-2, 3],
  ] as const) {
    fillRect(ctx, '#2a2a34', x + dx, y + dy, 2, 1)
  }

  fillEllipse(ctx, x, y, 2, 2, '#6a4a30')
}
