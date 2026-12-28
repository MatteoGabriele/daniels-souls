import { fillRect, noise } from '../../pixel'
import { drawDrip, type Drip } from '../details/drip'
import { drawNeedle } from '../details/gauge'
import { drawPaperStrips, type PaperStrip } from '../paperStrips'
import { BUCKET, FAN, RADIO } from './layout'
import { PIPE_GAUGE } from './smallThings'

type Ctx = CanvasRenderingContext2D

const DRIP: Drip = { x: BUCKET.x + 5, from: 60, to: BUCKET.y, period: 2.7, color: '#8ab4c0' }
const STRIPS: PaperStrip[] = [
  { x: FAN.x - 3, y: FAN.y + 21, length: 9, phase: 0 },
  { x: FAN.x - 3, y: FAN.y + 25, length: 7, phase: 0.9 },
]

export function drawSmallThingsLife(ctx: Ctx, clock: number): void {
  for (let i = 0; i < 3; i++) {
    const height = 1 + Math.floor(noise(Math.floor(clock * 7) + i * 11) * 3)
    fillRect(ctx, '#5aff9a', RADIO.x + 8 + i * 2, RADIO.y + 5 - height, 1, height)
  }
  drawNeedle(ctx, PIPE_GAUGE, 0.6 + Math.sin(clock * 6) * 0.05 + Math.sin(clock * 1.3) * 0.1)
  drawDrip(ctx, DRIP, clock)
  drawPaperStrips(ctx, STRIPS, clock, true)
}
