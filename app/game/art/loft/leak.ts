import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { loftHatch } from '../../level'
import { LEAK, ROOM } from './layout'

type Ctx = CanvasRenderingContext2D

const { x: SOURCE, from: SEAM, stream: PUDDLE_Y } = LEAK
const FLOOR = ROOM.floor

const CRACK = [
  [0, -9],
  [1, -10],
  [2, -11],
  [3, -12],
  [3, -13],
  [4, -14],
  [5, -15],
  [-1, -11],
  [-2, -12],
  [6, -13],
  [7, -14],
] as const

const DROP = { every: 2.6, time: 0.4 }
const HATCH = { edge: loftHatch.x + 8, spill: loftHatch.x - 6, bottom: FLOOR + 32 }

const PUDDLES = [
  { x: SOURCE + 1, half: 8 },
  { x: SOURCE - 46, half: 4 },
  { x: SOURCE - 152, half: 5 },
  { x: SOURCE - 330, half: 3 },
  { x: HATCH.edge + 7, half: 6 },
]

export function drawLeak(ctx: Ctx, clock: number): void {
  drawTapedCrack(ctx)

  for (const { x, half } of PUDDLES) {
    drawPuddle(ctx, x, half, clock)
  }

  drawWallDrop(ctx, clock)
  drawHatchDrop(ctx, clock)
}

function drawTapedCrack(ctx: Ctx): void {
  for (const [dx, dy] of CRACK) {
    fillRect(ctx, 'rgba(236,255,255,.8)', SOURCE + dx, SEAM + dy, 1, 1)
  }

  for (let i = 0; i < 13; i++) {
    drawTape(ctx, SOURCE - 4 + i, SEAM - 8 - Math.floor(i / 2))

    if (i < 11) {
      drawTape(ctx, SOURCE - 3 + i, SEAM - 14 + Math.floor(i * 0.7))
    }
  }

  for (let i = 0; i < 10; i++) {
    drawTape(ctx, SOURCE - 4 + i, SEAM - 4)
  }

  fillRect(ctx, 'rgba(10,26,38,.5)', SOURCE, SEAM - 1, 3, FLOOR - SEAM + 1)
}

function drawTape(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#aeb6be', x, y, 1, 3)
  fillRect(ctx, '#d8dee4', x, y, 1, 1)
}

function drawPuddle(ctx: Ctx, x: number, half: number, clock: number): void {
  fillRect(ctx, '#234650', x - half + 1, PUDDLE_Y - 1, half * 2 - 2, 3)
  fillRect(ctx, '#2f626c', x - half, PUDDLE_Y, half * 2, 1)

  const isRippling = Math.sin(clock * 1.3 + noise(x) * 6) > 0
  const shine = isRippling ? 1 : 0

  fillRect(ctx, '#6fb4b8', x - half + 2 + shine, PUDDLE_Y, Math.ceil(half * 0.6), 1)
}

function drawWallDrop(ctx: Ctx, clock: number): void {
  const share = (clock % DROP.every) / DROP.every

  if (share < 0.7) {
    fillRect(
      ctx,
      '#7ad8dc',
      SOURCE + 1,
      SEAM - 1 + Math.floor((share / 0.7) * (FLOOR - SEAM)),
      1,
      2,
    )
  } else if (share < 0.8) {
    fillRect(ctx, '#c8f4f8', SOURCE - 1, PUDDLE_Y - 1, 5, 1)
  }
}

function drawHatchDrop(ctx: Ctx, clock: number): void {
  const { edge, spill, bottom } = HATCH

  fillRect(ctx, '#2f626c', spill, PUDDLE_Y, edge - spill + 2, 1)

  const time = (clock + 1.2) % DROP.every

  if (time > DROP.time) {
    const splashHeight = time > 1.6 ? 2 : 1

    fillRect(ctx, '#7ad8dc', spill, PUDDLE_Y + 1, 1, splashHeight)
  } else {
    const fallen = (time / DROP.time) ** 2
    const distance = bottom - PUDDLE_Y - 5

    fillRect(ctx, '#a8f0f4', spill, PUDDLE_Y + 2 + fallen * distance, 1, 2)
  }
}
