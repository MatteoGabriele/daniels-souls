import { noise } from '#engine/math'
import { addGlow, fillRect } from '#engine/pixel'
import { WORLD_HEIGHT } from '../../constants'
import { createCanvas } from '../backdrop'
import { lightUpWith } from '../lighting'
import { drawReflection } from './gutter'
import { LAMP_Y, LAMPS, SHAFT_X, type Lamp } from './layout'
import { viewport } from '../../viewport'

type Ctx = CanvasRenderingContext2D

const LIGHT = { radius: 58, strength: 0.72, tint: [46, 30, 6] as [number, number, number] }
const FLICKER_RATE = 14
const MOOD_RATE = 0.9
const DYING = { period: 6.5, on: 0.7 }

export interface LitLamp {
  lamp: Lamp
  left: number
  image: HTMLCanvasElement
}

export function bakeSewerLamps(ctx: Ctx): LitLamp[] {
  const bakedLamps = LAMPS.map((lamp) => {
    const left = lamp.x - LIGHT.radius
    const [image, inner] = createCanvas(Math.min(LIGHT.radius * 2, SHAFT_X - left), WORLD_HEIGHT)

    inner.putImageData(lightUpWith(ctx, { ...LIGHT, x: lamp.x, y: LAMP_Y + 6 }, WORLD_HEIGHT), 0, 0)

    return { lamp, left, image }
  })

  return bakedLamps
}

function lampLevel({ x, kind }: Lamp, clock: number): number {
  const flicker = noise(Math.floor(clock * FLICKER_RATE) + x)

  if (kind === 'dying') {
    if ((clock + 1) % DYING.period < DYING.on && flicker > 0.5) {
      return 0.8
    }

    return 0
  }

  if (kind === 'slow') {
    const dip = flicker > 0.93 ? 0.5 : 0

    return Math.max(0, 0.72 + Math.sin(clock * 2.1 + x) * 0.16 - dip)
  }

  const isNervous = noise(Math.floor(clock * MOOD_RATE) + x) > 0.62

  if (isNervous) {
    return flicker > 0.45 ? 0.95 : 0.15
  }

  return 0.9 + flicker * 0.1
}

export function drawLampCases(ctx: Ctx): void {
  for (const { x } of LAMPS) {
    fillRect(ctx, '#3c3a3c', x - 4, LAMP_Y - 1, 9, 2)
    fillRect(ctx, '#3c3a3c', x, LAMP_Y - 7, 1, 7)
    fillRect(ctx, '#5a5448', x - 3, LAMP_Y + 1, 7, 5)
  }
}

export function drawSewerLamps(ctx: Ctx, lamps: LitLamp[], clock: number, viewX: number): void {
  for (const { lamp, left, image } of lamps) {
    if (left > viewX + viewport.width || left + image.width < viewX) {
      continue
    }

    const level = lampLevel(lamp, clock)

    ctx.globalCompositeOperation = 'lighten'
    ctx.globalAlpha = level
    ctx.drawImage(image, left, 0)
    ctx.globalCompositeOperation = 'source-over'
    ctx.globalAlpha = 1
    drawBulb(ctx, lamp.x, level)
    drawReflection(ctx, lamp.x, level, clock)
  }
}

function drawBulb(ctx: Ctx, x: number, level: number): void {
  ctx.globalAlpha = level
  fillRect(ctx, '#ffd98a', x - 3, LAMP_Y + 1, 7, 5)
  fillRect(ctx, '#fff6d8', x - 1, LAMP_Y + 2, 3, 3)
  ctx.globalAlpha = 1
  addGlow(ctx, 'rgba(255,180,80,.4)', x, LAMP_Y + 3, 22, level * 0.8)

  const cageOffsets = [-3, 0, 3]

  for (const dx of cageOffsets) {
    fillRect(ctx, '#2a2422', x + dx, LAMP_Y + 1, 1, 5)
  }

  fillRect(ctx, '#2a2422', x - 4, LAMP_Y + 6, 9, 1)
}
