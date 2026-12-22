import type { Point } from '../level'
import { addGlow, fillRect, seededRandom } from '../pixel'

type Ctx = CanvasRenderingContext2D

const SCRAWL_WIDTH = 25
const EMBERS = 3
const DIM = '#b8481a'
const CORE = '#ff9a3c'
const HOT = '#ffe0a0'
const GLOW = 'rgba(255,110,30,.7)'

type Stroke = [dx: number, dy: number, width: number]

function makeScrawl(seed: number): Stroke[] {
  const random = seededRandom(seed * 7919 + 13)
  const strokes: Stroke[] = []
  let dx = -Math.floor(SCRAWL_WIDTH / 2)
  while (dx < SCRAWL_WIDTH / 2) {
    const width = 1 + Math.floor(random() * 3)
    strokes.push([dx, Math.floor(random() * 3), width])
    if (random() < 0.5) strokes.push([dx + Math.floor(random() * width), random() < 0.5 ? 0 : 2, 1])
    dx += width + (random() < 0.3 ? 2 : 1)
  }
  return strokes
}

const scrawls = Array.from({ length: 16 }, (_, i) => makeScrawl(i))

export function drawTipMark(ctx: Ctx, spot: Point, index: number, clock: number, reading: boolean): void {
  const floor = spot.y
  const pulse = 0.5 + 0.5 * Math.sin(clock * 2.4 + index)
  addGlow(ctx, GLOW, spot.x, floor - 1, 18, (reading ? 0.55 : 0.3) + pulse * 0.15)
  const strokes = scrawls[index % scrawls.length] ?? []
  strokes.forEach(([dx, dy, width], i) => {
    const shimmer = Math.sin(clock * 5 + i * 1.7 + index) > 0.85
    fillRect(ctx, reading || shimmer ? HOT : i % 3 ? CORE : DIM, spot.x + dx, floor - 3 + dy, width, 1)
  })
  drawEmbers(ctx, spot, index, clock)
}

function drawEmbers(ctx: Ctx, spot: Point, index: number, clock: number): void {
  for (let i = 0; i < EMBERS; i++) {
    const phase = (clock * 0.45 + i / EMBERS + index * 0.37) % 1
    const x = spot.x + Math.sin((i + index) * 2.3) * 10 + Math.sin(phase * 6 + i) * 1.5
    ctx.globalAlpha = 1 - phase
    fillRect(ctx, phase < 0.3 ? HOT : CORE, x, spot.y - 3 - phase * 14, 1, 1)
  }
  ctx.globalAlpha = 1
}
