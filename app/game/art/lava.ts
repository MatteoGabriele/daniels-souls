import { addGlow, fillRect } from '#engine/pixel'
import { WORLD_HEIGHT } from '../constants'
import { isLava, LAVA_Y, tileSpans, type Span } from '../level'

type Ctx = CanvasRenderingContext2D

const LAVA = {
  surface: '#ffe08a',
  top: '#ff9a2a',
  middle: '#d8461a',
  deep: '#7a1a10',
  crust: '#4a1410',
}

const EMBERS = ['#ffd890', '#ff9f40', '#ff6a2a']
const BUBBLE_RATE = 0.9
const EMBER_COUNT = 5

export const LAVA_SPANS = tileSpans(isLava)

export function drawLava(ctx: Ctx, clock: number): void {
  for (const span of LAVA_SPANS) {
    drawPit(ctx, span, clock)
  }
}

function drawPit(ctx: Ctx, span: Span, clock: number): void {
  const width = span.right - span.left

  addGlow(
    ctx,
    'rgba(255,120,30,.5)',
    span.left + width / 2,
    LAVA_Y - 2,
    width * 0.7,
    0.5 + Math.sin(clock * 2.3) * 0.08,
  )

  fillRect(ctx, LAVA.top, span.left, LAVA_Y, width, 4)
  fillRect(ctx, LAVA.middle, span.left, LAVA_Y + 4, width, 7)
  fillRect(ctx, LAVA.deep, span.left, LAVA_Y + 11, width, WORLD_HEIGHT - LAVA_Y - 11)

  for (let x = span.left; x < span.right; x++) {
    const wave = Math.round(Math.sin(x * 0.3 + clock * 1.6) * 0.7)

    fillRect(ctx, LAVA.surface, x, LAVA_Y + wave, 1, 1)

    if (Math.sin(x * 0.13 - clock * 0.6) > 0.7) {
      fillRect(ctx, LAVA.crust, x, LAVA_Y + 2, 1, 2)
    }

    if (Math.sin(x * 0.09 + clock * 0.9) > 0.85) {
      fillRect(ctx, LAVA.top, x, LAVA_Y + 6 + (x % 3), 1, 1)
    }
  }

  drawBubble(ctx, span, clock)
  drawEmbers(ctx, span, clock)
}

function drawBubble(ctx: Ctx, span: Span, clock: number): void {
  const cycle = clock * BUBBLE_RATE + span.left * 0.01
  const step = Math.floor(cycle)
  const phase = cycle - step
  const x = span.left + 4 + ((step * 37 + span.left) % Math.max(1, span.right - span.left - 8))

  if (phase < 0.5) {
    const size = 1 + Math.floor(phase * 6)

    fillRect(ctx, LAVA.surface, x - size, LAVA_Y - size + 1, size * 2 + 1, size)
    fillRect(ctx, LAVA.top, x - size + 1, LAVA_Y - size + 2, size * 2 - 1, Math.max(1, size - 1))
  } else if (phase < 0.75) {
    const burst = (phase - 0.5) * 24

    const sides = [-1, 1]

    for (const dx of sides) {
      fillRect(ctx, LAVA.surface, x + dx * burst, LAVA_Y - 2 - burst * 0.6, 1, 1)
    }
  }
}

function drawEmbers(ctx: Ctx, span: Span, clock: number): void {
  const width = span.right - span.left

  for (let i = 0; i < EMBER_COUNT; i++) {
    const rise = (clock * 0.4 + i / EMBER_COUNT + span.left * 0.003) % 1
    const x = span.left + ((i * 29 + span.left) % width) + Math.sin(clock * 2 + i) * 3

    ctx.globalAlpha = 1 - rise
    fillRect(ctx, EMBERS[i % EMBERS.length] ?? LAVA.top, x, LAVA_Y - 2 - rise * 30, 1, 1)
  }

  ctx.globalAlpha = 1
}
