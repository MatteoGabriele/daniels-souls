import { drawFlange, drawPipe } from '#engine/materials'
import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { COPPER, drawCable, drawGrate, PETROL } from '../loft/props'
import { ROOM } from '../serviceLayout'
import { STEEL_RAMP } from './plating'

type Ctx = CanvasRenderingContext2D

const { left: LEFT, right: RIGHT, top: TOP } = ROOM
const WIDTH = RIGHT - LEFT
const DUCT = { y: TOP + 1, height: 15, rib: 9, strap: 58 }
const COPPER_Y = TOP + 19
const PETROL_Y = TOP + 25
const SHADE_HEIGHT = 46
const GRATES = [LEFT + 24, LEFT + 108, LEFT + 246]
const VALVE_X = LEFT + 136
const CABLES = ['#14181c', '#5a2420', '#1c3a4a']

export function drawCeiling(ctx: Ctx): void {
  for (let i = 0; i < SHADE_HEIGHT; i++) {
    fillRect(
      ctx,
      `rgba(6,5,12,${(0.58 * (1 - i / SHADE_HEIGHT)).toFixed(3)})`,
      LEFT,
      TOP + i,
      WIDTH,
      1,
    )
  }

  drawDuct(ctx)
  drawCables(ctx)
  drawPipes(ctx)
  drawValve(ctx)
}

function drawDuct(ctx: Ctx): void {
  const { y, height, rib, strap } = DUCT

  drawPipe(ctx, LEFT, y, WIDTH, height, STEEL_RAMP)

  for (let x = 4; x < WIDTH; x += rib) {
    fillRect(ctx, 'rgba(6,12,18,.38)', LEFT + x, y, 1, height)
    fillRect(ctx, 'rgba(200,220,232,.12)', LEFT + x + 1, y, 1, height)
  }

  for (let i = 0; i < 110; i++) {
    const stainColor = i % 3 ? 'rgba(8,12,16,.35)' : 'rgba(128,70,38,.5)'

    fillRect(
      ctx,
      stainColor,
      LEFT + noise(i + 610) * WIDTH,
      y + 3 + noise(i + 90) * (height - 4),
      1 + noise(i) * 4,
      1,
    )
  }

  for (let x = 8; x < WIDTH; x += strap) {
    fillRect(ctx, '#2a343c', LEFT + x, y - 1, 4, height + 2)
    fillRect(ctx, '#8398a6', LEFT + x, y - 1, 1, height + 2)
    fillRect(ctx, '#a9bcc8', LEFT + x + 2, y + height - 2, 1, 1)
  }

  for (const x of GRATES) {
    fillRect(ctx, '#74899a', x - 1, y + 4, 24, 8)
    drawGrate(ctx, x, y + 5, 22, 6)
  }
}

function drawCables(ctx: Ctx): void {
  const bottom = DUCT.y + DUCT.height

  for (let x = LEFT; x < LEFT + 270; x += 45) {
    CABLES.forEach((color, i) =>
      drawCable(
        ctx,
        { x, y: bottom + i },
        { x: x + 45, y: bottom + i },
        4 + i * 2 + noise(x + i) * 3,
        color,
      ),
    )

    fillRect(ctx, '#6a7c88', x, bottom - 1, 2, 5)
  }
}

function drawPipes(ctx: Ctx): void {
  drawPipe(ctx, LEFT, COPPER_Y, WIDTH, 5, COPPER)
  drawPipe(ctx, LEFT, PETROL_Y, WIDTH, 3, PETROL)

  for (let x = 38; x < WIDTH; x += 52) {
    drawFlange(ctx, LEFT + x, COPPER_Y, 5, COPPER)
    fillRect(ctx, 'rgba(70,140,110,.5)', LEFT + x + 4, COPPER_Y + 1, 3, 2)
    fillRect(ctx, '#141a20', LEFT + x + 22, COPPER_Y - 2, 3, 12)
    fillRect(ctx, '#5a6c78', LEFT + x + 22, COPPER_Y - 2, 1, 12)
  }

  for (let i = 0; i < 40; i++) {
    fillRect(
      ctx,
      'rgba(20,12,10,.45)',
      LEFT + noise(i + 720) * WIDTH,
      COPPER_Y + 1 + noise(i + 5) * 3,
      2 + noise(i) * 5,
      1,
    )
  }
}

function drawValve(ctx: Ctx): void {
  fillRect(ctx, '#8a6a3c', VALVE_X - 2, COPPER_Y - 1, 5, 7)
  fillRect(ctx, '#c09a58', VALVE_X - 2, COPPER_Y - 1, 1, 7)
  fillRect(ctx, '#7a858e', VALVE_X, COPPER_Y + 6, 1, 4)
  fillRect(ctx, '#8c2a24', VALVE_X - 4, COPPER_Y + 10, 9, 2)
  fillRect(ctx, '#c85040', VALVE_X - 4, COPPER_Y + 10, 9, 1)
}
