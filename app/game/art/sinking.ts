import { addGlow, fillRect } from '#engine/pixel'
import { LAVA_Y } from '../level'
import { isThrashing, sinkDepth, type Sink } from '../sink'
import { drawDaniel, LOOK_COLORS, type Look } from '../sprites'
import { createCanvas } from './backdrop'

type Ctx = CanvasRenderingContext2D

const SIZE = 32
const FEET = { x: 16, y: 28 }
const MOLTEN_TINT = 'rgba(255,96,24,.75)'
const SMOKE = ['#5a4a4a', '#3a3034']
const PUFFS = 4

let buffer: [HTMLCanvasElement, Ctx] | null = null

export function drawSinkingDaniel(ctx: Ctx, sink: Sink, look: Look, clock: number): void {
  buffer ??= createCanvas(SIZE, SIZE)

  const [canvas, art] = buffer
  const thrashing = isThrashing(sink)
  const thrash = thrashing ? Math.sin(sink.time * 30) : 0
  const feetY = Math.round(sink.y + sinkDepth(sink) + thrash)
  const left = Math.round(sink.x) - FEET.x
  const top = feetY - FEET.y
  const surface = Math.max(0, Math.min(SIZE, LAVA_Y - top))

  paintDaniel(art, sink, look, thrashing, surface)
  addGlow(ctx, 'rgba(255,120,30,.6)', sink.x, LAVA_Y, 14, 0.7)

  if (surface > 0) {
    ctx.drawImage(canvas, 0, 0, SIZE, surface, left, top, SIZE, surface)
  }

  for (let row = surface; row < SIZE; row++) {
    const depth = row - surface

    ctx.globalAlpha = Math.max(0, 0.8 - depth / 10)

    if (ctx.globalAlpha === 0) {
      break
    }

    const wobble = Math.round(Math.sin(row * 0.7 + clock * 8) * Math.min(1.5, depth / 3))

    ctx.drawImage(canvas, 0, row, SIZE, 1, left + wobble, top + row, SIZE, 1)
  }

  ctx.globalAlpha = 1
  drawSplash(ctx, sink)
  drawSmoke(ctx, sink)
}

function paintDaniel(art: Ctx, sink: Sink, look: Look, thrashing: boolean, surface: number): void {
  art.clearRect(0, 0, SIZE, SIZE)

  const flail = thrashing && Math.floor(sink.time * 10) % 2 === 0

  drawDaniel(art, {
    x: FEET.x,
    y: FEET.y,
    facing: flail ? -sink.facing : sink.facing,
    legs: 'air',
    arm: thrashing ? 'hook' : 'rest',
    look,
    palette: LOOK_COLORS[look],
  })

  art.globalCompositeOperation = 'source-atop'
  fillRect(art, MOLTEN_TINT, 0, surface, SIZE, SIZE - surface)
  art.globalCompositeOperation = 'source-over'
}

function drawSplash(ctx: Ctx, sink: Sink): void {
  const spread = Math.min(1, sink.time * 2)
  const width = Math.round(6 + spread * 8)

  fillRect(ctx, '#ffe08a', sink.x - width, LAVA_Y - 1, width * 2 + 1, 1)
  fillRect(ctx, '#ff9a2a', sink.x - width + 2, LAVA_Y - 2, width * 2 - 3, 1)

  const lap = Math.floor(sink.time * 8) % 2

  const sides = [-1, 1]

  for (const side of sides) {
    fillRect(ctx, '#ffffff', sink.x + side * (width + lap), LAVA_Y - 2, 1, 1)
  }
}

function drawSmoke(ctx: Ctx, sink: Sink): void {
  for (let i = 0; i < PUFFS; i++) {
    const rise = (sink.time * 1.3 + i / PUFFS) % 1
    const wobble = Math.sin(sink.time * 5 + i * 2) * 2
    const x = Math.round(sink.x + (i - 1.5) * 4 + wobble)
    const y = Math.round(LAVA_Y - 4 - rise * 26)
    const size = 1 + Math.floor(rise * 3)

    ctx.globalAlpha = 0.8 * (1 - rise)
    fillRect(ctx, SMOKE[i % SMOKE.length] ?? '#5a4a4a', x, y, size, size)
  }

  ctx.globalAlpha = 1
}
