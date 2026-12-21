import { LIGHT_FX, type JukeboxFx } from '../jukebox'
import type { Point } from '../level'
import { addGlow, drawSprite, fillEllipse, fillRect, type Palette, type SpriteRows } from '../pixel'

type Ctx = CanvasRenderingContext2D

interface JukeboxColors {
  arch: string
  inner: string
  window: string
  shine: string
}

const JUKEBOX_OFF: JukeboxColors = { arch: '#4a2a26', inner: '#3a2420', window: '#2a1e18', shine: '#3a2a22' }
const JUKEBOX_ON: JukeboxColors = { arch: '#e8432e', inner: '#f7a531', window: '#ffcf6a', shine: '#fff5d2' }

const NOTE: SpriteRows = ['..##', '..#.', '..#.', '###.', '##..']
const NOTE_PALETTES: Palette[] = ['#ffd070', '#ff7ab0', '#7ae8ff', '#fff5d2', '#b0ff8a'].map((color) => ({ '#': color }))
const POPS = [[-70, -120], [-30, -150], [10, -165], [45, -140], [80, -110]] as const

function drawJukeboxFace(ctx: Ctx, centerX: number, floor: number, colors: JukeboxColors): void {
  const x = centerX - 8
  const y = floor - 22
  fillEllipse(ctx, centerX, y + 5, 6, 4, colors.arch)
  fillEllipse(ctx, centerX, y + 5, 4, 3, colors.inner)
  fillEllipse(ctx, centerX, y + 6, 2, 1, '#6b3418')
  fillRect(ctx, colors.window, x + 3, y + 9, 10, 6)
  fillRect(ctx, colors.shine, x + 4, y + 10, 2, 1)
}

export function drawJukeboxState(ctx: Ctx, box: Point, lit: boolean, clock: number, fx: JukeboxFx | null): void {
  const time = fx?.time ?? LIGHT_FX.done
  if (fx && time < LIGHT_FX.on) {
    drawWaking(ctx, box, time)
    return
  }
  if (!lit) return
  addGlow(ctx, 'rgba(255,170,60,.45)', box.x, box.y - 14, 34 + Math.round(Math.sin(clock * 4)) * 2)
  drawJukebox(ctx, box.x, box.y, JUKEBOX_ON)
  drawIdleNote(ctx, box, clock)
  if (fx) drawBurst(ctx, box, time - LIGHT_FX.on)
}

function drawWaking(ctx: Ctx, box: Point, time: number): void {
  if (time < LIGHT_FX.hit) return
  const age = time - LIGHT_FX.hit
  const span = LIGHT_FX.on - LIGHT_FX.hit
  const jitter = Math.round(Math.sin(age * 70) * 1.5 * (1 - age / span))
  const flicker = Math.sin(age * 90) + Math.sin(age * 37) > 1.4 - (age / span) * 2.4
  drawJukebox(ctx, box.x + jitter, box.y, flicker ? JUKEBOX_ON : JUKEBOX_OFF)
  if (flicker) addGlow(ctx, 'rgba(255,170,60,.4)', box.x, box.y - 14, 18)
  if (Math.floor(age * 20) % 3 === 0) {
    fillRect(ctx, '#bfe6ff', box.x - 6 + ((age * 97) % 12), box.y - 24, 1, 3)
    fillRect(ctx, '#ffffff', box.x - 7 + ((age * 53) % 14), box.y - 23, 3, 1)
  }
}

function drawIdleNote(ctx: Ctx, box: Point, clock: number): void {
  const rise = (clock * 0.5 + box.x * 0.01) % 1
  ctx.globalAlpha = Math.sin(rise * Math.PI) * 0.8
  drawSprite(ctx, NOTE, NOTE_PALETTES[Math.floor(clock * 0.5 + box.x) % NOTE_PALETTES.length] ?? {}, box.x + 6 + Math.sin(rise * 6) * 2, box.y - 28 - rise * 16)
  ctx.globalAlpha = 1
}

function drawBurst(ctx: Ctx, box: Point, age: number): void {
  const fade = Math.max(0, 1 - age / 0.5)
  addGlow(ctx, 'rgba(255,240,190,.95)', box.x, box.y - 14, 16 + age * 40, fade)
  const wave = Math.min(1, age / 0.7)
  const reach = 10 + wave * 70
  ctx.globalAlpha = (1 - wave) * 0.85
  fillRect(ctx, '#ffd070', box.x - reach, box.y - 12, reach * 2, 1)
  fillRect(ctx, '#fff5d2', box.x - reach * 0.5, box.y - 12, reach, 1)
  fillRect(ctx, '#fff5d2', box.x, box.y - 14 - reach * 0.3, 1, reach * 0.6)
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(255,170,60,.5)', box.x, box.y, 10 + wave * 50, (1 - wave) * 0.6)
  POPS.forEach(([vx, vy], i) => {
    const t = age - i * 0.04
    if (t < 0) return
    const x = box.x + vx * t * 0.6
    const y = box.y - 22 + vy * t + 130 * t * t
    ctx.globalAlpha = Math.max(0, 1 - t / 1.3)
    drawSprite(ctx, NOTE, NOTE_PALETTES[i % NOTE_PALETTES.length] ?? {}, x - 2, y - 2)
  })
  ctx.globalAlpha = 1
}

export function drawJukebox(ctx: Ctx, centerX: number, floor: number, face: JukeboxColors = JUKEBOX_OFF): void {
  const x = centerX - 8
  const y = floor - 22
  fillEllipse(ctx, centerX, floor, 10, 2, '#00000066')
  fillRect(ctx, '#6b3418', x, y + 5, 16, 17)
  fillRect(ctx, '#4a2210', x, y + 5, 2, 17)
  fillRect(ctx, '#8a4a24', x + 14, y + 5, 2, 17)
  fillEllipse(ctx, centerX, y + 5, 8, 5, '#6b3418')
  drawJukeboxFace(ctx, centerX, floor, face)
  fillRect(ctx, '#2a140a', x + 3, y + 16, 10, 5)
  fillRect(ctx, '#4a2a14', x + 4, y + 17, 8, 1)
  fillRect(ctx, '#4a2a14', x + 4, y + 19, 8, 1)
}
