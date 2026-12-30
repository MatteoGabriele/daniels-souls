import { fillRect } from '#engine/pixel'
import { ceilingLeak, looseWire } from '../level'
import { CRACKLE_EVERY, LEAK_EVERY } from '../looseWire'
import { drawCrackle } from './crackle'
import { drawDrip, type Drip } from './details/drip'

type Ctx = CanvasRenderingContext2D

const DRIP: Drip = {
  x: ceilingLeak.x,
  from: ceilingLeak.y,
  to: ceilingLeak.floor - 1,
  period: LEAK_EVERY,
  color: '#5aa4aa',
}

export function drawLooseWire(ctx: Ctx, clock: number): void {
  const age = clock % CRACKLE_EVERY

  drawWetSpot(ctx)
  drawDrip(ctx, DRIP, clock)
  drawCrackle(ctx, looseWire, age, Math.floor(clock / CRACKLE_EVERY))
}

function drawWetSpot(ctx: Ctx): void {
  const { x, floor } = ceilingLeak

  fillRect(ctx, '#2a4a52', x - 3, floor, 7, 1)
  fillRect(ctx, '#4a7a80', x - 1, floor, 2, 1)
}
