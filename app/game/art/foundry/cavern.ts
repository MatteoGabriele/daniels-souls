import { seededRandom } from '#engine/math'
import { addGlow, fillRect, mixColor } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { shiftOf, spanOf, type Region } from './layout'

type Ctx = CanvasRenderingContext2D

export interface Cavern {
  image: HTMLCanvasElement
  left: number
  gateX: number
}

const FACTOR = 0.18

const AIR = {
  warm: ['#2a0c10', '#6a2418'],
  teal: ['#081a22', '#164450'],
  cold: ['#0a0c16', '#262c40'],
} as const

const FALLS = [0.08, 0.2, 0.31]
const GATE = { at: 0.66, top: 38, half: 11, bottom: 64 }
const CAUSEWAY = { length: 150, drop: 26, gap: 5, speed: 3 }

function airColor(region: Region, at: number, depth: number): string {
  const t = region.molten ? at : 0.5 + at / 2
  const warm = mixColor(AIR.warm[0], AIR.warm[1], depth)
  const teal = mixColor(AIR.teal[0], AIR.teal[1], depth)
  const cold = mixColor(AIR.cold[0], AIR.cold[1], depth)

  if (t < 0.55) {
    return mixColor(warm, teal, Math.max(0, (t - 0.3) / 0.25))
  }

  return mixColor(teal, cold, Math.min(1, (t - 0.55) / 0.25))
}

export function bakeCavern(region: Region): Cavern {
  const span = spanOf(region, FACTOR)
  const width = span.to - span.from
  const [image, ctx] = createCanvas(width, region.bottom)

  for (let x = 0; x < width; x += 2) {
    for (let y = 0; y < region.bottom; y += 2) {
      const dither = ((x / 2 + y / 2) % 2) * 0.04

      fillRect(
        ctx,
        airColor(region, x / width, Math.min(1, Math.floor((y / 110 + dither) * 9) / 9)),
        x,
        y,
        2,
        2,
      )
    }
  }

  drawRidge(ctx, region, width, 58, 0.55, 5)
  drawRidge(ctx, region, width, 74, 0.8, 9)
  drawGate(ctx, width)

  return { image, left: span.from, gateX: span.from + width * GATE.at }
}

function drawRidge(
  ctx: Ctx,
  region: Region,
  width: number,
  summit: number,
  shade: number,
  seed: number,
): void {
  const random = seededRandom(seed)

  const peaks = Array.from({ length: Math.ceil(width / 46) }, (_, i) => ({
    x: i * 46 + random() * 26,
    y: summit + random() * 16,
  }))

  for (let x = 0; x < width; x++) {
    const jag = Math.sin(x * 0.7 + seed) * 1.5

    const slopes = peaks.map((peak) => peak.y + Math.abs(x - peak.x) * 0.9 + jag)
    const top = Math.round(Math.min(...slopes))

    fillRect(
      ctx,
      mixColor(airColor(region, x / width, 0.5), '#06040a', shade),
      x,
      top,
      1,
      region.bottom - top,
    )

    fillRect(ctx, mixColor(airColor(region, x / width, 1), '#c88060', 0.15), x, top, 1, 1)
  }
}

function drawGate(ctx: Ctx, width: number): void {
  const x = Math.round(width * GATE.at)

  for (let step = 0; step < CAUSEWAY.length; step++) {
    const y = causewayY(step)

    fillRect(ctx, '#141a26', x - step, y, 1, 60)
    fillRect(ctx, '#4a5a70', x - step, y, 1, 1)
  }

  for (let y = GATE.top - 8; y < GATE.bottom + 40; y++) {
    const half = GATE.half + 7 + Math.floor(Math.max(0, y - GATE.top) / 5)

    fillRect(ctx, '#181e2c', x - half, y, half * 2, 1)
    fillRect(ctx, '#3a465c', x - half, y, 1, 1)
  }

  for (let y = GATE.top; y < GATE.bottom; y++) {
    const rise = GATE.half - (y - GATE.top)
    let arch: number

    if (rise > 0) {
      arch = Math.round(Math.sqrt(GATE.half ** 2 - rise ** 2))
    } else {
      arch = GATE.half
    }

    fillRect(ctx, '#7a8aa4', x - arch - 1, y, arch * 2 + 2, 1)
    fillRect(ctx, '#030308', x - arch, y, arch * 2, 1)
  }
}

const causewayY = (distance: number) =>
  GATE.bottom + Math.round((distance / CAUSEWAY.length) * CAUSEWAY.drop)

function drawPilgrims(ctx: Ctx, gateX: number, clock: number): void {
  const offset = (clock * CAUSEWAY.speed) % CAUSEWAY.gap

  for (let distance = CAUSEWAY.length - offset; distance > 0; distance -= CAUSEWAY.gap) {
    const x = Math.round(gateX - distance)
    const y = causewayY(distance)

    ctx.globalAlpha = Math.min(1, distance / GATE.half)
    fillRect(ctx, '#8a9ab4', x, y - 4, 1, 4)
    fillRect(ctx, '#7affb0', x, y - 5, 1, 1)
  }

  ctx.globalAlpha = 1
}

export function drawCavern(
  ctx: Ctx,
  region: Region,
  cavern: Cavern,
  viewX: number,
  clock: number,
): void {
  const shift = shiftOf(region, FACTOR, viewX)

  ctx.drawImage(cavern.image, cavern.left + shift, 0)

  const falls = region.molten ? FALLS : []

  for (const [i, at] of falls.entries()) {
    const x = cavern.left + shift + Math.round(cavern.image.width * at)

    for (let y = 36 + i * 9; y < 100; y++) {
      const bright = Math.floor(y * 0.3 - clock * 9 + i * 5) % 5 === 0

      const lavaColor = bright ? '#ffb050' : '#a83c1a'

      fillRect(ctx, lavaColor, x + Math.round(Math.sin(y * 0.15 + i)), y, 2, 1)
    }

    addGlow(ctx, 'rgba(255,110,40,.35)', x, 92, 22, 0.7)
  }

  const gateX = cavern.gateX + shift
  const breath = 0.5 + Math.sin(clock * 0.7) * 0.2

  addGlow(ctx, 'rgba(150,190,255,.4)', gateX, GATE.bottom - 10, 20, breath)
  fillRect(ctx, '#c8dcff', gateX - 1, GATE.bottom - 13, 2, 3)
  drawPilgrims(ctx, gateX, clock)
}
