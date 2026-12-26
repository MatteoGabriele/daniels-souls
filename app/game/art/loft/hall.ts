import { ventValve } from '../../level'
import { fillEllipse, fillRect } from '../../pixel'
import { drawRustGear } from '../rustGear'
import { BULBS, DUCT, GEAR_SIGN, ROOM, TANK, TUBES, VALVE } from './layout'
import { drawBox, drawFloorShadow } from './perspective'
import { COPPER, drawCable, drawFlange, drawPipe, IRON, PETROL } from './props'

type Ctx = CanvasRenderingContext2D

const UNDER_DUCT = DUCT.y + DUCT.height

export function drawHall(ctx: Ctx): void {
  drawTankStand(ctx)
  drawGear(ctx)
  drawManifold(ctx)
  for (const { x } of TUBES) drawTubeCase(ctx, x)
  for (let span = 0; span <= BULBS.spans; span++) fillRect(ctx, '#1c2630', BULBS.left + ((BULBS.right - BULBS.left) * span) / BULBS.spans, UNDER_DUCT, 1, BULBS.y - UNDER_DUCT)
}

function drawTankStand(ctx: Ctx): void {
  const { left, right, top, bottom } = TANK
  const width = right - left
  for (const x of [left + 10, right - 16]) drawPipe(ctx, x, UNDER_DUCT, top - UNDER_DUCT + 6, 5, PETROL, true)
  const stand = { x: left - 3, top: bottom, width: width + 6, bottom: ROOM.floor - 1, depth: 0.2 }
  drawFloorShadow(ctx, stand, 12)
  drawBox(ctx, stand, { front: '#364654', side: '#1a2530', lid: '#5d7284' })
  for (let x = left + 1; x < right - 20; x += 40) {
    fillRect(ctx, '#17212b', x, bottom + 2, 34, 6)
    fillRect(ctx, '#2a3845', x + 1, bottom + 3, 32, 4)
    fillRect(ctx, '#8ba0b0', x + 15, bottom + 4, 5, 1)
  }
  fillRect(ctx, '#0d141c', left - 1, ROOM.floor - 2, width + 2, 1)
}

function drawGear(ctx: Ctx): void {
  const { x, y } = GEAR_SIGN
  for (const dx of [-12, 12]) drawCable(ctx, { x: x + dx, y: UNDER_DUCT }, { x: x + dx, y: y - 18 }, 0, '#6a7c8a')
  fillEllipse(ctx, x + 3, y + 4, 22, 22, 'rgba(4,8,16,.45)')
  drawRustGear(ctx, x, y)
}

function drawManifold(ctx: Ctx): void {
  const { x } = ventValve
  drawPipe(ctx, x - 6, UNDER_DUCT - 2, 101, 13, PETROL, true)
  for (const y of [74, 104, 156]) drawFlange(ctx, x - 6, y, 13, PETROL, true)
  drawPipe(ctx, x - 34, 112, 29, 8, IRON)
  drawFlange(ctx, x - 18, 112, 8, IRON)
  drawPipe(ctx, x + 13, UNDER_DUCT - 2, 101, 6, COPPER, true)
  drawFlange(ctx, x + 13, 90, 6, COPPER, true)
  drawFlange(ctx, x - 6, VALVE.wheelY - 7, 13, PETROL, true)
  fillEllipse(ctx, x, VALVE.wheelY, 3, 3, '#0e2430')
  fillEllipse(ctx, x, VALVE.wheelY, 2, 2, '#4f9cae')
  fillEllipse(ctx, x, VALVE.gaugeY, 3, 3, '#0e151c')
  fillEllipse(ctx, x, VALVE.gaugeY, 2, 2, '#e4e8e0')
  drawFloorShadow(ctx, { x: x - 7, width: 27, bottom: 159, depth: 0.05 }, 5)
}

function drawTubeCase(ctx: Ctx, x: number): void {
  for (const dx of [-10, 9]) fillRect(ctx, '#1c2630', x + dx, UNDER_DUCT, 1, 5)
  fillRect(ctx, '#2a3743', x - 15, UNDER_DUCT + 4, 30, 2)
}
