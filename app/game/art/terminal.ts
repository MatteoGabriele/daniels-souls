import { addGlow, drawSprite, fillRect, type Palette, type SpriteRows } from '#engine/pixel'
import { LIGHT_FX, type TerminalFx } from '../terminal'
import type { Point } from '../level'
import { drawStation, screenOf, signTopOf } from './stations/index'
import { drawSaveSign } from './stations/saveSign'
import { cursorOf, SCREEN_OFF, SCREEN_ON } from './stations/station'

type Ctx = CanvasRenderingContext2D

const TAG: SpriteRows = ['..#..##..', '.#...#.#.', '#...#...#', '.#.#...#.', '..##..#..']
const BRACES: SpriteRows = ['.##.##.', '.#...#.', '#.....#', '.#...#.', '.##.##.']
const PLUS: SpriteRows = ['.#.', '###', '.#.']
const GLYPHS = [TAG, BRACES, PLUS]

const GLYPH_COLORS = ['#00dc82', '#a8ffd8', '#b48cff', '#ffffff', '#7ae8ff']
const GLYPH_PALETTES: Palette[] = GLYPH_COLORS.map((color) => ({ '#': color }))

const POPS = [
  [-70, -120],
  [-30, -150],
  [10, -165],
  [45, -140],
  [80, -110],
] as const

function screenMiddle(box: Point): Point {
  const screen = screenOf(box)

  return { x: screen.x + screen.width / 2, y: screen.y + screen.height / 2 }
}

const screenTop = (box: Point) => screenOf(box).y

export function drawTerminalState(
  ctx: Ctx,
  box: Point,
  lit: boolean,
  clock: number,
  fx: TerminalFx | null,
): void {
  const time = fx?.time ?? LIGHT_FX.done

  if (fx && time < LIGHT_FX.on) {
    drawWaking(ctx, box, time, clock)

    return
  }

  if (!lit) {
    drawSaveSign(ctx, box.x, signTopOf(box), false, clock)

    return
  }

  const middle = screenMiddle(box)

  addGlow(ctx, 'rgba(0,220,130,.4)', middle.x, middle.y, 24 + Math.round(Math.sin(clock * 4)) * 2)
  drawStation(ctx, box, SCREEN_ON)
  drawSaveSign(ctx, box.x, signTopOf(box), true, clock)
  drawCursor(ctx, box, clock)
  drawIdleGlyph(ctx, box, clock)

  if (fx) {
    drawBurst(ctx, box, time - LIGHT_FX.on)
  }
}

function drawWaking(ctx: Ctx, box: Point, time: number, clock: number): void {
  if (time < LIGHT_FX.hit) {
    drawSaveSign(ctx, box.x, signTopOf(box), false, clock)

    return
  }

  const age = time - LIGHT_FX.hit
  const span = LIGHT_FX.on - LIGHT_FX.hit
  const jitter = Math.round(Math.sin(age * 70) * 1.5 * (1 - age / span))
  const flicker = Math.sin(age * 90) + Math.sin(age * 37) > 1.4 - (age / span) * 2.4

  const screen = flicker ? SCREEN_ON : SCREEN_OFF

  drawStation(ctx, box, screen, jitter)
  drawSaveSign(ctx, box.x + jitter, signTopOf(box), flicker, clock)

  const middle = screenMiddle(box)

  if (flicker) {
    addGlow(ctx, 'rgba(0,220,130,.4)', middle.x, middle.y, 18)
  }

  if (Math.floor(age * 20) % 3 === 0) {
    const top = screenTop(box)

    fillRect(ctx, '#bfe6ff', box.x - 4 + ((age * 97) % 8), top - 5, 1, 3)
    fillRect(ctx, '#ffffff', box.x - 5 + ((age * 53) % 10), top - 4, 3, 1)
  }
}

function drawCursor(ctx: Ctx, box: Point, clock: number): void {
  if (Math.floor(clock * 2.5) % 2) {
    return
  }

  const [x, y] = cursorOf(screenOf(box))

  fillRect(ctx, SCREEN_ON.text, x, y, 2, 1)
}

function drawIdleGlyph(ctx: Ctx, box: Point, clock: number): void {
  const rise = (clock * 0.5 + box.x * 0.01) % 1
  const pick = Math.floor(clock * 0.5 + box.x)

  ctx.globalAlpha = Math.sin(rise * Math.PI) * 0.8

  drawSprite(
    ctx,
    GLYPHS[pick % GLYPHS.length] ?? PLUS,
    GLYPH_PALETTES[pick % GLYPH_PALETTES.length] ?? {},
    box.x + 4 + Math.sin(rise * 6) * 2,
    signTopOf(box) - 8 - rise * 14,
  )

  ctx.globalAlpha = 1
}

function drawBurst(ctx: Ctx, box: Point, age: number): void {
  const fade = Math.max(0, 1 - age / 0.5)
  const middle = screenMiddle(box)

  addGlow(ctx, 'rgba(200,255,230,.95)', middle.x, middle.y, 16 + age * 40, fade)

  const wave = Math.min(1, age / 0.7)
  const reach = 10 + wave * 70

  ctx.globalAlpha = (1 - wave) * 0.85
  fillRect(ctx, '#00dc82', middle.x - reach, middle.y + 1, reach * 2, 1)
  fillRect(ctx, '#c8ffe6', middle.x - reach * 0.5, middle.y + 1, reach, 1)
  fillRect(ctx, '#c8ffe6', middle.x, middle.y - reach * 0.3, 1, reach * 0.6)
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(0,220,130,.5)', box.x, box.y, 10 + wave * 50, (1 - wave) * 0.6)

  POPS.forEach(([vx, vy], i) => {
    const t = age - i * 0.04

    if (t < 0) {
      return
    }

    const x = middle.x + vx * t * 0.6
    const y = middle.y - 4 + vy * t + 130 * t * t

    ctx.globalAlpha = Math.max(0, 1 - t / 1.3)

    drawSprite(
      ctx,
      GLYPHS[i % GLYPHS.length] ?? PLUS,
      GLYPH_PALETTES[i % GLYPH_PALETTES.length] ?? {},
      x - 3,
      y - 2,
    )
  })

  ctx.globalAlpha = 1
}
