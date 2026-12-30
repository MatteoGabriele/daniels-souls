import { drawFlange, drawPipe } from '#engine/materials'
import { fillEllipse, fillRect } from '#engine/pixel'
import { ventValve } from '../../level'
import { drawRustGear } from '../rustGear'
import { BULBS, DUCT, FRAME, GEAR_SIGN, TUBES, VALVE } from './layout'
import { COPPER, drawCable, IRON, PETROL } from './props'

type Ctx = CanvasRenderingContext2D

const UNDER_DUCT = DUCT.y + DUCT.height

export function drawHall(ctx: Ctx): void {
  drawTankFrame(ctx)
  drawGear(ctx)
  drawManifold(ctx)

  for (const { x } of TUBES) {
    drawTubeCase(ctx, x)
  }

  for (let span = 0; span <= BULBS.spans; span++) {
    fillRect(
      ctx,
      '#1c2630',
      BULBS.left + ((BULBS.right - BULBS.left) * span) / BULBS.spans,
      UNDER_DUCT,
      1,
      BULBS.y - UNDER_DUCT,
    )
  }
}

function drawTankFrame(ctx: Ctx): void {
  const { left, right, top, bottom } = FRAME

  fillRect(ctx, 'rgba(4,8,16,.45)', left - 2, top - 2, right - left + 4, bottom - top + 4)
  fillRect(ctx, '#4c5e6e', left, top, right - left, bottom - top)
  fillRect(ctx, '#9db2c2', left, top, right - left, 1)
  fillRect(ctx, '#26333f', left, bottom - 1, right - left, 1)
  fillRect(ctx, '#0a121c', left + 4, top + 3, right - left - 8, bottom - top - 5)

  for (let x = left + 2; x < right; x += 27) {
    const boltRows = [top + 1, bottom - 3]

    for (const y of boltRows) {
      fillRect(ctx, '#c4d6e2', x, y, 1, 1)
    }
  }
}

function drawGear(ctx: Ctx): void {
  const { x, y } = GEAR_SIGN

  const cableOffsets = [-12, 12]

  for (const dx of cableOffsets) {
    drawCable(ctx, { x: x + dx, y: UNDER_DUCT }, { x: x + dx, y: y - 18 }, 0, '#6a7c8a')
  }

  fillEllipse(ctx, x + 3, y + 4, 22, 22, 'rgba(4,8,16,.45)')
  drawRustGear(ctx, x, y)
}

function drawManifold(ctx: Ctx): void {
  const { x } = ventValve

  drawPipe(ctx, x - 6, UNDER_DUCT - 2, 101, 13, PETROL, true)

  const flangeRows = [74, 104, 156]

  for (const y of flangeRows) {
    drawFlange(ctx, x - 6, y, 13, PETROL, true)
  }

  drawPipe(ctx, x - 34, 112, 29, 8, IRON)
  drawFlange(ctx, x - 18, 112, 8, IRON)
  drawPipe(ctx, x + 13, UNDER_DUCT - 2, 101, 6, COPPER, true)
  drawFlange(ctx, x + 13, 90, 6, COPPER, true)
  drawFlange(ctx, x - 6, VALVE.wheelY - 7, 13, PETROL, true)
  fillEllipse(ctx, x, VALVE.wheelY, 3, 3, '#0e2430')
  fillEllipse(ctx, x, VALVE.wheelY, 2, 2, '#4f9cae')
  fillEllipse(ctx, x, VALVE.gaugeY, 3, 3, '#0e151c')
  fillEllipse(ctx, x, VALVE.gaugeY, 2, 2, '#e4e8e0')
}

function drawTubeCase(ctx: Ctx, x: number): void {
  const hangerOffsets = [-10, 9]

  for (const dx of hangerOffsets) {
    fillRect(ctx, '#1c2630', x + dx, UNDER_DUCT, 1, 5)
  }

  fillRect(ctx, '#2a3743', x - 15, UNDER_DUCT + 4, 30, 2)
}
