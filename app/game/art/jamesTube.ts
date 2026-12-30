import { drawPipe } from '#engine/materials'
import { addGlow, fillEllipse, fillRect } from '#engine/pixel'
import { DEN, TUBE } from './jamesLayout'
import { drawLightCone } from './loft/props'

type Ctx = CanvasRenderingContext2D

const { x: X, y: Y } = TUBE
const TOP = DEN.ceiling
const GLASS = { half: 8, height: 14 }
const STEEL = ['#10151a', '#2e3840', '#5d6b76', '#90a0a8', '#56646e', '#2a343c', '#0e1216']

const COLLARS = [
  { half: 14, dy: 0, rows: 2 },
  { half: 11, dy: 2, rows: 2 },
  { half: 9, dy: 7, rows: 2 },
  { half: 11, dy: 12, rows: 2 },
  { half: 13, dy: 14, rows: 2 },
  { half: 14, dy: 16, rows: 1 },
]

export function drawTubeLight(ctx: Ctx, clock: number): void {
  const power = 0.9 + Math.sin(clock * 1.3) * 0.06

  drawLightCone(ctx, X, TOP + 17, DEN.floor, 9, 46, '120,190,190', 0.1 * power)
  addGlow(ctx, 'rgba(140,220,210,.45)', X, Y + 4, 18, 0.7 * power)
}

export function drawTube(ctx: Ctx, clock: number): void {
  const power = 0.85 + Math.sin(clock * 1.7) * 0.1

  drawGlass(ctx, power)

  for (const { half, dy, rows } of COLLARS) {
    drawCollar(ctx, half, TOP + dy, rows)
  }

  const clipOffsets = [-12, -5, 4, 11]

  for (const dx of clipOffsets) {
    fillRect(ctx, '#a2b6c4', X + dx, TOP + 1, 1, 1)
  }

  const wireOffsets = [-11, 10]

  for (const dx of wireOffsets) {
    fillRect(ctx, '#465058', X + dx, TOP + 4, 1, 9)
  }

  fillRect(ctx, '#bafce0', X - 10, TOP + 16, 20, 1)
  drawGauge(ctx, X + 16, TOP + 7)
  addGlow(ctx, 'rgba(110,250,190,.4)', X, TOP + 17, 16, 0.6 * power)
}

function drawGlass(ctx: Ctx, power: number): void {
  const { half, height } = GLASS

  fillRect(ctx, '#071412', X - half, TOP, half * 2, height)

  for (let row = 0; row < height; row++) {
    fillRect(
      ctx,
      `rgba(90,240,180,${(0.1 + (row / height) * 0.22 * power).toFixed(3)})`,
      X - half + 1,
      TOP + row,
      half * 2 - 2,
      1,
    )
  }

  fillRect(ctx, 'rgba(214,255,240,.55)', X - 6, TOP + 3, 1, 9)
  fillRect(ctx, 'rgba(214,255,240,.2)', X - 4, TOP + 3, 2, 9)
  fillRect(ctx, 'rgba(120,220,190,.35)', X + 6, TOP + 3, 1, 9)
}

function drawCollar(ctx: Ctx, half: number, y: number, rows: number): void {
  drawPipe(ctx, X - half, y, rows, half * 2, STEEL, true)
  fillRect(ctx, 'rgba(255,240,210,.22)', X - half + 1, y, half * 2 - 2, 1)
  fillRect(ctx, 'rgba(0,0,0,.4)', X - half, y + rows - 1, half * 2, 1)
}

function drawGauge(ctx: Ctx, x: number, y: number): void {
  fillRect(ctx, '#515e68', x - 5, y, 3, 1)
  fillEllipse(ctx, x, y, 3, 3, '#465058')
  fillEllipse(ctx, x, y, 2, 2, '#d8d0b4')
  fillRect(ctx, '#a02430', x, y - 1, 1, 2)
}
