import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { sewerHatch } from '../../level'
import { drawHatch } from '../hatch'
import { drawOldBricks } from '../oldBricks'
import { drawGutter } from './gutter'
import { drawLampCases } from './lamps'
import { FLOOR, LEFT, OUTFLOW_X, RIGHT, ROOF, SPY } from './layout'
import { drawMouth } from './mouth'
import { drawPipes } from './pipes'

type Ctx = CanvasRenderingContext2D

const WIDTH = RIGHT - LEFT
const RIBS = [84, 152, 220, 288]
const VAULT = 14
const STAINS = 16
const OUTFLOW = { y: 143, ring: 10, hole: 7 }

export function drawSewer(ctx: Ctx): void {
  drawOldBricks(ctx, LEFT, ROOF, WIDTH, FLOOR - ROOF, 0)
  drawVault(ctx)
  drawDamp(ctx)

  for (const dx of RIBS) {
    drawRib(ctx, LEFT + dx)
  }

  drawPipes(ctx)
  drawOutflow(ctx)
  drawHatch(ctx, sewerHatch)
  drawLampCases(ctx)
  drawSpyCamera(ctx)
  drawGutter(ctx)
  drawMouth(ctx)
}

function drawVault(ctx: Ctx): void {
  for (let i = 0; i < VAULT; i++) {
    fillRect(ctx, `rgba(8,5,8,${(0.6 - i * 0.042).toFixed(2)})`, LEFT, ROOF + i, WIDTH, 1)
  }

  for (let x = LEFT; x < RIGHT; x += 9) {
    fillRect(ctx, '#7a6a60', x, ROOF - 4, 8, 4)
    fillRect(ctx, '#94827a', x, ROOF - 4, 8, 1)
  }
}

function drawDamp(ctx: Ctx): void {
  for (let dx = 0; dx < WIDTH; dx++) {
    const tuft = noise(Math.floor(dx / 3)) * 7
    const wave = Math.sin(dx * 0.07) * 3
    const moss = 3 + tuft + wave

    const mossColor = noise(dx * 3.1) > 0.4 ? '#46583a' : '#36482f'

    fillRect(ctx, mossColor, LEFT + dx, FLOOR - moss, 1, moss)
    fillRect(ctx, 'rgba(20,34,26,.5)', LEFT + dx, FLOOR - moss - 6, 1, 6)
  }

  for (let i = 0; i < STAINS; i++) {
    fillRect(
      ctx,
      'rgba(196,190,164,.2)',
      LEFT + 8 + noise(i * 5.7) * 310,
      ROOF + 8,
      1 + Math.round(noise(i)),
      10 + noise(i * 2.2) * 26,
    )
  }
}

function drawRib(ctx: Ctx, x: number): void {
  const height = FLOOR - ROOF

  fillRect(ctx, '#6e6660', x, ROOF, 8, height)
  fillRect(ctx, '#8c847c', x, ROOF, 1, height)
  fillRect(ctx, '#3a3432', x + 7, ROOF, 1, height)
  fillRect(ctx, '#24201f', x + 8, ROOF, 3, height)

  for (let i = 0; i < 6; i++) {
    fillRect(ctx, '#6e6660', x - 6 + i, ROOF, 1, i + 1)
    fillRect(ctx, '#6e6660', x + 13 - i, ROOF, 1, i + 1)
  }

  fillRect(ctx, '#46583a', x, FLOOR - 7, 8, 7)
  fillRect(ctx, '#3a3432', x + 2, ROOF + 26, 1, 14)
}

function drawDisc(ctx: Ctx, y: number, radius: number, color: string): void {
  for (let dy = -radius; dy <= radius; dy++) {
    const half = Math.round(Math.sqrt(radius ** 2 - dy ** 2))

    fillRect(ctx, color, OUTFLOW_X - half, y + dy, half * 2 + 1, 1)
  }
}

function drawOutflow(ctx: Ctx): void {
  const { y, ring, hole } = OUTFLOW

  drawDisc(ctx, y, ring, '#7c736b')
  drawDisc(ctx, y, hole, '#0a0a0c')

  const rustOffsets = [-5, -2, 2, 5]

  for (const dx of rustOffsets) {
    fillRect(ctx, '#6a4a3c', OUTFLOW_X + dx, y - 6, 1, 13)
  }
}

function drawSpyCamera(ctx: Ctx): void {
  const { x, y } = SPY

  fillRect(ctx, '#6c7074', x + 6, y - 5, 2, 6)
  fillRect(ctx, '#a4aaac', x, y, 8, 4)
  fillRect(ctx, '#c8cecf', x, y, 8, 1)
}
