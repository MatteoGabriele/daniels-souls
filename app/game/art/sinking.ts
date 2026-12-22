import { WATER_Y } from '../level'
import { drawRing, fillRect } from '../pixel'
import { isThrashing, sinkDepth, type Sink } from '../sink'
import { drawGeorge, LOOK_COLORS, type Look } from '../sprites'
import { createCanvas } from './backdrop'

type Ctx = CanvasRenderingContext2D

const SIZE = 32
const FEET = { x: 16, y: 28 }
const UNDERWATER_TINT = 'rgba(20,70,110,.6)'
const BUBBLES = 4

let buffer: [HTMLCanvasElement, Ctx] | null = null

export function drawSinkingGeorge(ctx: Ctx, sink: Sink, look: Look, clock: number): void {
  buffer ??= createCanvas(SIZE, SIZE)
  const [canvas, art] = buffer
  const thrashing = isThrashing(sink)
  const feetY = Math.round(sink.y + sinkDepth(sink) + (thrashing ? Math.sin(sink.time * 30) : 0))
  const left = Math.round(sink.x) - FEET.x
  const top = feetY - FEET.y
  const surface = Math.max(0, Math.min(SIZE, WATER_Y - top))
  paintGeorge(art, sink, look, thrashing, surface)
  if (surface > 0) ctx.drawImage(canvas, 0, 0, SIZE, surface, left, top, SIZE, surface)
  for (let row = surface; row < SIZE; row++) {
    const depth = row - surface
    ctx.globalAlpha = Math.max(0.2, 0.9 - depth / 28)
    const wobble = Math.round(Math.sin(row * 0.7 + clock * 8) * Math.min(1.5, depth / 4))
    ctx.drawImage(canvas, 0, row, SIZE, 1, left + wobble, top + row, SIZE, 1)
  }
  ctx.globalAlpha = 1
  drawRipples(ctx, sink)
  drawBubbles(ctx, sink.x, feetY - 12, clock)
}

function paintGeorge(art: Ctx, sink: Sink, look: Look, thrashing: boolean, surface: number): void {
  art.clearRect(0, 0, SIZE, SIZE)
  const flail = thrashing && Math.floor(sink.time * 10) % 2 === 0
  drawGeorge(art, {
    x: FEET.x, y: FEET.y, facing: flail ? -sink.facing : sink.facing, legs: 'air',
    arm: thrashing ? 'hook' : 'rest', reach: thrashing ? 0.6 : 0, palette: LOOK_COLORS[look], look,
  })
  art.globalCompositeOperation = 'source-atop'
  fillRect(art, UNDERWATER_TINT, 0, surface, SIZE, SIZE - surface)
  art.globalCompositeOperation = 'source-over'
}

function drawRipples(ctx: Ctx, sink: Sink): void {
  for (let i = 0; i < 2; i++) {
    const grow = (sink.time * 1.4 + i * 0.5) % 1
    ctx.globalAlpha = 1 - grow
    drawRing(ctx, sink.x, WATER_Y, 5 + grow * 12, '#c8f6ff', 0.15)
  }
  ctx.globalAlpha = 1
  fillRect(ctx, '#9ad0e0', sink.x - 6, WATER_Y, 13, 1)
}

function drawBubbles(ctx: Ctx, x: number, mouthY: number, clock: number): void {
  if (mouthY <= WATER_Y) return
  for (let i = 0; i < BUBBLES; i++) {
    const rise = (clock * 1.6 + i / BUBBLES) % 1
    const y = Math.round(mouthY - rise * (mouthY - WATER_Y))
    const bubbleX = Math.round(x + (i - 1.5) * 2 + Math.sin(clock * 6 + i * 2))
    fillRect(ctx, '#c8f6ff', bubbleX, y, rise > 0.5 ? 2 : 1, rise > 0.5 ? 2 : 1)
  }
}
