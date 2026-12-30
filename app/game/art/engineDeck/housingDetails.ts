import { drawFlange, drawPipe } from '#engine/materials'
import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { drawGrate, IRON } from '../loft/props'
import { ROOM } from '../serviceLayout'
import { FAN } from './layout'
import { drawPlate, STEEL_RAMP } from './plating'

type Ctx = CanvasRenderingContext2D

interface Housing {
  left: number
  top: number
  width: number
}

const { back: BACK, top: TOP } = ROOM

export function drawHousingDetails(ctx: Ctx, { left, top, width }: Housing): void {
  drawNeck(ctx, top)

  for (let i = 0; i < 260; i++) {
    const stainColor = i % 4 ? 'rgba(8,12,18,.22)' : 'rgba(132,72,38,.38)'

    fillRect(
      ctx,
      stainColor,
      left + 1 + noise(i + 60) * (width - 4),
      top + 1 + noise(i + 460) * (BACK - top - 2),
      1 + noise(i) * 3,
      1,
    )
  }

  const boltColumns = [left + 2, left + width - 4]

  for (const x of boltColumns) {
    for (let y = top + 4; y < BACK - 3; y += 8) {
      fillRect(ctx, '#1c252c', x, y + 1, 1, 1)
      fillRect(ctx, '#93a6b2', x, y, 1, 1)
    }
  }

  fillRect(ctx, '#27323a', left + 1, BACK - 15, width - 3, 1)
  fillRect(ctx, '#667884', left + 1, BACK - 14, width - 3, 1)
  drawOil(ctx)
  drawGrate(ctx, left + 7, BACK - 12, 20, 8)
  drawMotorBox(ctx, left + width - 25)
  drawPipe(ctx, left + width - 7, BACK - 40, 40, 3, IRON, true)

  const flangeRows = [BACK - 34, BACK - 18]

  for (const y of flangeRows) {
    drawFlange(ctx, left + width - 7, y, 3, IRON, true)
  }
}

function drawNeck(ctx: Ctx, top: number): void {
  const left = FAN.x - 15

  drawPipe(ctx, left, TOP + 16, top - TOP - 15, 30, STEEL_RAMP, true)
  fillRect(ctx, '#7c909c', left - 2, top - 2, 34, 1)
  fillRect(ctx, '#2a343c', left - 2, top - 1, 34, 2)
}

function drawOil(ctx: Ctx): void {
  for (let i = 0; i < 9; i++) {
    const x = FAN.x - 20 + noise(i + 71) * 40
    const start = FAN.y + Math.sqrt(FAN.rim ** 2 - (x - FAN.x) ** 2)
    const length = Math.min(BACK - 4 - start, 5 + noise(i + 80) * 14)

    for (let dy = 0; dy < length; dy++) {
      fillRect(
        ctx,
        `rgba(10,9,10,${(0.6 * (1 - dy / length)).toFixed(2)})`,
        x,
        start + dy,
        1 + (i % 2),
        1,
      )
    }
  }
}

function drawMotorBox(ctx: Ctx, x: number): void {
  drawPlate(ctx, x, BACK - 13, 15, 10, '#59666f')
  fillRect(ctx, '#2a343c', x + 11, BACK - 10, 1, 4)

  for (let row = 0; row < 5; row++) {
    fillRect(
      ctx,
      '#b8902c',
      x + 5 - Math.floor(row / 2),
      BACK - 11 + row,
      1 + Math.floor(row / 2) * 2,
      1,
    )
  }

  fillRect(ctx, '#1a1a1a', x + 5, BACK - 10, 1, 3)
}
