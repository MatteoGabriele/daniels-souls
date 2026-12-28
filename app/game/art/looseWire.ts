import { ceilingLeak, looseWire } from '../level'
import { CRACKLE_EVERY, LEAK_EVERY } from '../looseWire'
import { fillRect } from '../pixel'
import { drawCrackle, isArcing } from './crackle'
import { drawDrip, type Drip } from './details/drip'

type Ctx = CanvasRenderingContext2D

const DRIP: Drip = { x: ceilingLeak.x, from: ceilingLeak.y, to: ceilingLeak.floor - 1, period: LEAK_EVERY, color: '#7ad8dc' }

export function drawLooseWire(ctx: Ctx, clock: number): void {
  const age = clock % CRACKLE_EVERY
  drawPuddle(ctx, isArcing(age))
  drawDrip(ctx, DRIP, clock)
  drawCrackle(ctx, looseWire, age, Math.floor(clock / CRACKLE_EVERY))
}

function drawPuddle(ctx: Ctx, lit: boolean): void {
  const { x, y, floor } = ceilingLeak
  fillRect(ctx, '#1f3c42', x - 2, y - 3, 5, 1)
  fillRect(ctx, '#4f9aa0', x, y - 2, 1, 1)
  fillRect(ctx, lit ? '#8fd4ea' : '#3a767e', x - 5, floor, 11, 1)
  fillRect(ctx, lit ? '#5a9ab0' : '#2a565e', x - 3, floor + 1, 8, 1)
  fillRect(ctx, lit ? '#e8fbff' : '#6fb4b8', x - 3, floor, 3, 1)
}
