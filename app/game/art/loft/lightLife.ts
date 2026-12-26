import { addGlow, fillRect, noise } from '../../pixel'
import type { World } from '../../world'
import { BULBS, CHANNEL, MAIN_FAN, ROOM, TANK, TUBES } from './layout'
import { drawLightCone } from './props'

type Ctx = CanvasRenderingContext2D

const TUBE_Y = 68
const SPAN = (BULBS.right - BULBS.left) / BULBS.spans

const hangAt = (x: number) => BULBS.y + Math.round(Math.sin((((x - BULBS.left) % SPAN) / SPAN) * Math.PI) * BULBS.sag)

export function drawTubes(ctx: Ctx, clock: number): void {
  for (const { x, seed } of TUBES) {
    const power = tubePower(clock, seed)
    fillRect(ctx, power > 0 ? '#e4f6ff' : '#3a4a58', x - 12, TUBE_Y, 24, 1)
    if (power <= 0) continue
    addGlow(ctx, 'rgba(150,200,240,.4)', x, TUBE_Y + 1, 20, power)
    drawLightCone(ctx, x, TUBE_Y + 1, ROOM.floor, 12, 40, '110,160,210', 0.16 * power)
  }
}

function tubePower(clock: number, seed: number): number {
  const cycle = (clock + seed * 1.7) % 9
  if (cycle > 6.2 && cycle < 7.6) return noise(Math.floor(clock * 16) + seed) > 0.55 ? 0.7 : 0
  if (cycle > 7.6 && cycle < 8.3) return 0
  return 0.85 + noise(Math.floor(clock * 10) + seed) * 0.15
}

export function drawBulbs(ctx: Ctx, clock: number, left: number, right: number): void {
  for (let x = Math.max(BULBS.left, left); x < Math.min(BULBS.right, right); x++) fillRect(ctx, '#0c141c', x, hangAt(x), 1, 1)
  for (let x = BULBS.left + 7, i = 0; x < BULBS.right; x += BULBS.gap, i++) {
    if (x < left || x > right) continue
    const y = hangAt(x) + 1
    fillRect(ctx, '#1c2630', x, y, 2, 1)
    fillRect(ctx, '#ffdc9c', x, y + 1, 2, 2)
    addGlow(ctx, 'rgba(255,176,90,.55)', x + 1, y + 2, 8, 0.6 + Math.sin(clock * 1.1 + i) * 0.08)
  }
}

export function drawFloorShine(ctx: Ctx, clock: number, anger: number): void {
  ctx.globalCompositeOperation = 'lighter'
  const color = anger > 0.6 ? '200,60,50' : '60,180,200'
  for (let y = ROOM.back + 14; y < ROOM.front; y++) {
    const spread = (y - ROOM.back - 12) * 2.4
    const wobble = Math.sin(y * 1.7 + clock * 1.8) * 3
    fillRect(ctx, `rgba(${color},.1)`, TANK.left - spread + wobble, y, TANK.right - TANK.left + spread * 2, 1)
  }
  ctx.globalCompositeOperation = 'source-over'
}

function mirroredLight(x: number, anger: number): string | null {
  if (x > TANK.left - 4 && x < TANK.right + 4) return anger > 0.6 ? '190,62,58' : '66,186,200'
  return Math.abs(x - MAIN_FAN.x) < MAIN_FAN.radius ? '70,130,190' : null
}

export function drawChannel(ctx: Ctx, clock: number, left: number, right: number, anger: number): void {
  const { top, bottom } = CHANNEL
  const from = Math.max(CHANNEL.left, Math.floor(left / 4) * 4)
  const to = Math.min(CHANNEL.right, right)
  if (from >= to) return
  for (let y = top; y < bottom; y++) fillRect(ctx, `rgb(${8 - (y - top) * 0.2},${32 - (y - top)},${48 - (y - top) * 1.3})`, from, y, to - from, 1)
  for (let y = top + 1; y < bottom; y++) {
    const depth = (y - top) / (bottom - top)
    const size = 5 + depth * 9
    for (let x = from + (y % 3) * 2; x < to; x += size) {
      const swell = Math.sin(x * 0.045 + clock * 0.9 + y * 0.7) + Math.sin(x * 0.11 - clock * 1.3 + y * 1.9)
      if (swell < 0.15) continue
      const light = mirroredLight(x + swell * 4, anger)
      fillRect(ctx, `rgba(${light ?? '70,100,140'},${((light ? 0.42 : 0.16) * (1 - depth * 0.7) * Math.min(1, swell)).toFixed(2)})`, x, y, size * Math.min(1, swell), 1)
    }
  }
  for (let x = BULBS.left + 7, i = 0; x < BULBS.right; x += BULBS.gap, i++) if (x > from && x < to - 3) drawBulbMirror(ctx, x, i, clock)
  fillRect(ctx, '#050a10', from, top - 3, to - from, 2)
  fillRect(ctx, 'rgba(150,215,230,.35)', from, top - 1, to - from, 1)
}

function drawBulbMirror(ctx: Ctx, x: number, i: number, clock: number): void {
  const length = 5 + Math.round(noise(i + 70) * 8)
  for (let row = 0; row < length; row++) {
    const drift = Math.sin(clock * 1.4 + row * 1.1 + i * 2.3)
    if (drift < -0.2) continue
    fillRect(ctx, `rgba(255,186,110,${(0.34 * (1 - row / length)).toFixed(2)})`, x + Math.round(drift), CHANNEL.top + 1 + row, 2 + Math.round(noise(row + i) * 2), 1)
  }
}

export function drawFanLight(ctx: Ctx, { fan, clock }: World): void {
  const { x, y, radius } = MAIN_FAN
  const flicker = 0.9 + Math.sin(fan.angle * 6) * 0.1 + Math.sin(clock * 0.7) * 0.04
  addGlow(ctx, 'rgba(90,160,230,.4)', x, y, 44, 0.7 * flicker)
  ctx.globalCompositeOperation = 'lighter'
  for (let beam = 0; beam < 6; beam++) {
    const turn = fan.angle + (beam / 6) * Math.PI * 2 + 0.5
    const lean = Math.cos(turn) * 22
    if (Math.sin(turn) < -0.3) continue
    for (let row = y; row < ROOM.floor; row += 2) {
      const share = (row - y) / (ROOM.floor - y)
      fillRect(ctx, `rgba(100,165,230,${(0.1 * (1 - share * 0.6)).toFixed(3)})`, x + lean * (0.4 + share) - 3 - share * 5, row, 6 + share * 10, 2)
    }
  }
  ctx.globalCompositeOperation = 'source-over'
}

export const fanBack = (radius: number) => (radius === MAIN_FAN.radius ? '#245a80' : '#0f2536')
