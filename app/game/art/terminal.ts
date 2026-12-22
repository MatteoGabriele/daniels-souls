import { LIGHT_FX, type TerminalFx } from '../terminal'
import type { Point } from '../level'
import { addGlow, drawSprite, fillEllipse, fillRect, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface ScreenColors {
  screen: string
  text: string
  shine: string
  led: string
}

const SCREEN_OFF: ScreenColors = { screen: '#121816', text: '#1c2420', shine: '#26302c', led: '#3a1a1a' }
const SCREEN_ON: ScreenColors = { screen: '#04301c', text: '#00dc82', shine: '#c8ffe6', led: '#00ff9a' }
const CODE_LINES: [indent: number, width: number][] = [[0, 7], [2, 5], [2, 8], [0, 3]]

const TAG: SpriteRows = ['..#..##..', '.#...#.#.', '#...#...#', '.#.#...#.', '..##..#..']
const BRACES: SpriteRows = ['.##.##.', '.#...#.', '#.....#', '.#...#.', '.##.##.']
const PLUS: SpriteRows = ['.#.', '###', '.#.']
const GLYPHS = [TAG, BRACES, PLUS]
const GLYPH_PALETTES: Palette[] = ['#00dc82', '#a8ffd8', '#b48cff', '#ffffff', '#7ae8ff'].map((color) => ({ '#': color }))
const POPS = [[-70, -120], [-30, -150], [10, -165], [45, -140], [80, -110]] as const

export function drawTerminalState(ctx: Ctx, box: Point, lit: boolean, clock: number, fx: TerminalFx | null): void {
  const time = fx?.time ?? LIGHT_FX.done
  if (fx && time < LIGHT_FX.on) {
    drawWaking(ctx, box, time)
    return
  }
  if (!lit) return
  addGlow(ctx, 'rgba(0,220,130,.4)', box.x, box.y - 16, 32 + Math.round(Math.sin(clock * 4)) * 2)
  drawTerminal(ctx, box.x, box.y, SCREEN_ON)
  drawCursor(ctx, box, clock)
  drawIdleGlyph(ctx, box, clock)
  if (fx) drawBurst(ctx, box, time - LIGHT_FX.on)
}

function drawWaking(ctx: Ctx, box: Point, time: number): void {
  if (time < LIGHT_FX.hit) return
  const age = time - LIGHT_FX.hit
  const span = LIGHT_FX.on - LIGHT_FX.hit
  const jitter = Math.round(Math.sin(age * 70) * 1.5 * (1 - age / span))
  const flicker = Math.sin(age * 90) + Math.sin(age * 37) > 1.4 - (age / span) * 2.4
  drawTerminal(ctx, box.x + jitter, box.y, flicker ? SCREEN_ON : SCREEN_OFF)
  if (flicker) addGlow(ctx, 'rgba(0,220,130,.4)', box.x, box.y - 16, 18)
  if (Math.floor(age * 20) % 3 === 0) {
    fillRect(ctx, '#bfe6ff', box.x - 6 + ((age * 97) % 12), box.y - 26, 1, 3)
    fillRect(ctx, '#ffffff', box.x - 7 + ((age * 53) % 14), box.y - 25, 3, 1)
  }
}

function drawCursor(ctx: Ctx, box: Point, clock: number): void {
  if (Math.floor(clock * 2.5) % 2) return
  fillRect(ctx, SCREEN_ON.text, box.x - 1, box.y - 15, 2, 1)
}

function drawIdleGlyph(ctx: Ctx, box: Point, clock: number): void {
  const rise = (clock * 0.5 + box.x * 0.01) % 1
  const pick = Math.floor(clock * 0.5 + box.x)
  ctx.globalAlpha = Math.sin(rise * Math.PI) * 0.8
  drawSprite(ctx, GLYPHS[pick % GLYPHS.length] ?? PLUS, GLYPH_PALETTES[pick % GLYPH_PALETTES.length] ?? {}, box.x + 6 + Math.sin(rise * 6) * 2, box.y - 32 - rise * 16)
  ctx.globalAlpha = 1
}

function drawBurst(ctx: Ctx, box: Point, age: number): void {
  const fade = Math.max(0, 1 - age / 0.5)
  addGlow(ctx, 'rgba(200,255,230,.95)', box.x, box.y - 16, 16 + age * 40, fade)
  const wave = Math.min(1, age / 0.7)
  const reach = 10 + wave * 70
  ctx.globalAlpha = (1 - wave) * 0.85
  fillRect(ctx, '#00dc82', box.x - reach, box.y - 14, reach * 2, 1)
  fillRect(ctx, '#c8ffe6', box.x - reach * 0.5, box.y - 14, reach, 1)
  fillRect(ctx, '#c8ffe6', box.x, box.y - 16 - reach * 0.3, 1, reach * 0.6)
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(0,220,130,.5)', box.x, box.y, 10 + wave * 50, (1 - wave) * 0.6)
  POPS.forEach(([vx, vy], i) => {
    const t = age - i * 0.04
    if (t < 0) return
    const x = box.x + vx * t * 0.6
    const y = box.y - 24 + vy * t + 130 * t * t
    ctx.globalAlpha = Math.max(0, 1 - t / 1.3)
    drawSprite(ctx, GLYPHS[i % GLYPHS.length] ?? PLUS, GLYPH_PALETTES[i % GLYPH_PALETTES.length] ?? {}, x - 3, y - 2)
  })
  ctx.globalAlpha = 1
}

export function drawTerminal(ctx: Ctx, centerX: number, floor: number, colors: ScreenColors = SCREEN_OFF): void {
  const x = centerX - 9
  fillEllipse(ctx, centerX, floor, 11, 2, '#00000066')
  drawDesk(ctx, x, floor)
  drawMonitor(ctx, x + 2, floor - 24, colors)
}

function drawDesk(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#3a3440', x, floor - 9, 18, 2)
  fillRect(ctx, '#5a5262', x, floor - 9, 18, 1)
  fillRect(ctx, '#24202a', x + 1, floor - 7, 2, 7)
  fillRect(ctx, '#24202a', x + 15, floor - 7, 2, 7)
  fillRect(ctx, '#2a2a32', x + 3, floor - 10, 12, 1)
  for (let k = 0; k < 12; k += 2) fillRect(ctx, '#4a4a56', x + 3 + k, floor - 10, 1, 1)
}

function drawMonitor(ctx: Ctx, x: number, y: number, colors: ScreenColors): void {
  fillRect(ctx, '#6a6672', x, y, 14, 13)
  fillRect(ctx, '#4a4652', x + 12, y, 2, 13)
  fillRect(ctx, '#8a8692', x, y, 14, 1)
  fillRect(ctx, '#4a4652', x + 5, y + 13, 4, 1)
  fillRect(ctx, colors.screen, x + 2, y + 2, 10, 8)
  CODE_LINES.forEach(([indent, width], row) => fillRect(ctx, colors.text, x + 3 + indent, y + 3 + row * 2, Math.min(width, 8 - indent), 1))
  fillRect(ctx, colors.shine, x + 2, y + 2, 2, 1)
  fillRect(ctx, colors.led, x + 11, y + 11, 1, 1)
}
