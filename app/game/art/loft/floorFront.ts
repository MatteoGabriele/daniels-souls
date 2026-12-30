import { noise } from '#engine/math'
import { fillRect, mixColor } from '#engine/pixel'
import { WORLD_HEIGHT } from '../../constants'
import { ROOM } from './layout'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, front: FRONT } = ROOM
const WIDTH = RIGHT - LEFT
const JOINT_STEP = 64

export function drawFloorFront(ctx: Ctx): void {
  for (let y = FRONT; y < WORLD_HEIGHT; y++) {
    fillRect(
      ctx,
      mixColor('#3a4857', '#0e141d', Math.min(1, Math.floor((y - FRONT) / 4) / 4)),
      LEFT,
      y,
      WIDTH,
      1,
    )
  }

  fillRect(ctx, '#8ea2b3', LEFT, FRONT, WIDTH, 1)
  fillRect(ctx, '#566879', LEFT, FRONT + 1, WIDTH, 2)
  fillRect(ctx, '#18212c', LEFT, FRONT + 3, WIDTH, 1)

  for (let x = LEFT + 30; x < RIGHT; x += JOINT_STEP) {
    fillRect(ctx, '#111923', x, FRONT + 1, 1, WORLD_HEIGHT - FRONT)
    fillRect(ctx, 'rgba(180,204,222,.2)', x + 1, FRONT + 4, 1, 12)
  }

  for (let i = 0; i < 60; i++) {
    fillRect(ctx, 'rgba(6,10,18,.4)', LEFT + noise(i + 210) * WIDTH, FRONT, 1 + noise(i) * 3, 1)
  }
}
