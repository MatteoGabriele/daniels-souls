import { context2d, fillEllipse, fillRect } from '#engine/pixel'
import { createCanvas } from './backdrop'

type Ctx = CanvasRenderingContext2D

export const DOOR = { half: 12, height: 30 }
export const LAMP_RISE = 47
export const DIAL_RISE = 37
export const FRONT = { width: 52, height: 60 }

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const STEPS = 10
const LIT = { base: 0.34, power: 0.78, reach: 58, tone: [1.08, 0.97, 0.78], night: [16, 10, 18] }
const DARK = { base: 0.3, power: 0, reach: 1, tone: [0.86, 0.9, 1.1], night: [16, 11, 28] }
const STEEL = { fill: '#626a78', light: '#98a2b0', dark: '#3a404c', line: '#20242c' }
const TIMBER = { fill: '#96643e', light: '#c8925c', dark: '#5e3c24', line: '#2e1c12' }
const BRASS = { fill: '#b07c36', light: '#efc878', dark: '#6a4620' }
const ENAMEL = { fill: '#2f6a58', light: '#559a80', dark: '#1d463b', line: '#10251f' }
const CENTER = FRONT.width / 2

export interface LiftFront {
  frame: HTMLCanvasElement
  doors: [left: HTMLCanvasElement, right: HTMLCanvasElement]
}

export interface LiftSprites {
  dark: LiftFront
  lit: LiftFront
  cabin: HTMLCanvasElement
}

export const bakeLift = (): LiftSprites => ({
  dark: bakeFront(false),
  lit: bakeFront(true),
  cabin: bakeCabin(),
})

const bakeFront = (isLit: boolean): LiftFront => ({
  frame: bakeFrame(isLit),
  doors: [bakeDoor(isLit, -1), bakeDoor(isLit, 1)],
})

function bakeFrame(isLit: boolean): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(FRONT.width, FRONT.height)

  ctx.translate(CENTER, FRONT.height)
  paintPosts(ctx)
  paintHeader(ctx)
  paintCallPanel(ctx)
  paintLamp(ctx)
  ctx.clearRect(-DOOR.half, -DOOR.height, DOOR.half * 2, DOOR.height)
  shine(canvas, isLit, 0, 0)

  if (isLit) {
    fillRect(ctx, '#fff0c0', -3, -LAMP_RISE, 6, 1)
  }

  return canvas
}

function paintPosts(ctx: Ctx): void {
  const posts = [-19, 13]

  for (const left of posts) {
    fillRect(ctx, TIMBER.line, left - 1, -37, 8, 37)
    fillRect(ctx, TIMBER.fill, left, -36, 6, 36)
    fillRect(ctx, TIMBER.light, left, -36, 1, 36)
    fillRect(ctx, TIMBER.dark, left + 4, -36, 2, 36)

    for (let y = -33; y < -4; y += 7) {
      fillRect(ctx, BRASS.light, left + 2, y, 1, 1)
    }

    fillRect(ctx, TIMBER.dark, left - 1, -4, 8, 4)
    fillRect(ctx, TIMBER.light, left - 1, -4, 8, 1)
  }

  const trimColumns = [-13, 12]

  for (const x of trimColumns) {
    const trimColor = x < 0 ? BRASS.light : BRASS.fill

    fillRect(ctx, trimColor, x, -31, 1, 31)
  }

  fillRect(ctx, BRASS.light, -13, -31, 26, 1)
}

function paintHeader(ctx: Ctx): void {
  fillRect(ctx, TIMBER.line, -21, -38, 42, 7)
  fillRect(ctx, TIMBER.fill, -20, -37, 40, 5)
  fillRect(ctx, TIMBER.light, -20, -37, 40, 1)
  fillRect(ctx, TIMBER.dark, -20, -33, 40, 1)

  const studColumns = [-17, -13, 12, 16]

  for (const x of studColumns) {
    fillRect(ctx, BRASS.light, x, -35, 1, 1)
  }

  ctx.save()
  ctx.beginPath()
  ctx.rect(-10, -46, 20, 11)
  ctx.clip()
  fillEllipse(ctx, 0, -DIAL_RISE + 1, 9, 8, BRASS.dark)
  fillEllipse(ctx, 0, -DIAL_RISE + 1, 8, 7, BRASS.light)
  fillEllipse(ctx, 0, -DIAL_RISE + 1, 7, 6, '#efe2bc')
  ctx.restore()

  for (const [x, y] of [
    [-5, -38],
    [-3, -41],
    [0, -42],
    [3, -41],
    [5, -38],
  ] as const) {
    fillRect(ctx, '#5a4630', x, y, 1, 1)
  }

  fillRect(ctx, BRASS.fill, -9, -36, 18, 1)
}

function paintCallPanel(ctx: Ctx): void {
  fillRect(ctx, BRASS.dark, 21, -19, 5, 9)
  fillRect(ctx, BRASS.fill, 21, -19, 4, 8)
  fillRect(ctx, BRASS.light, 21, -19, 4, 1)
  fillRect(ctx, '#2a1c14', 22, -17, 2, 2)
  fillRect(ctx, '#2a1c14', 22, -14, 2, 2)
}

function paintLamp(ctx: Ctx): void {
  fillRect(ctx, STEEL.line, -1, -54, 2, 4)
  fillRect(ctx, ENAMEL.light, -2, -51, 4, 1)
  fillRect(ctx, ENAMEL.fill, -4, -50, 8, 1)
  fillRect(ctx, ENAMEL.fill, -5, -49, 10, 2)
  fillRect(ctx, ENAMEL.light, -4, -49, 3, 1)
  fillRect(ctx, '#5c5444', -3, -LAMP_RISE, 6, 1)
}

function bakeDoor(isLit: boolean, side: -1 | 1): HTMLCanvasElement {
  const { half: width, height } = DOOR
  const [canvas, ctx] = createCanvas(width, height)
  const handle = side < 0 ? width - 3 : 2

  fillRect(ctx, ENAMEL.fill, 0, 0, width, height)
  fillRect(ctx, ENAMEL.light, 0, 0, 1, height)

  const edgeX = side < 0 ? width - 1 : 0

  fillRect(ctx, ENAMEL.line, edgeX, 0, 1, height)
  fillRect(ctx, ENAMEL.dark, 2, 16, 8, 8)
  fillRect(ctx, ENAMEL.fill, 3, 17, 7, 7)
  fillRect(ctx, ENAMEL.light, 3, 23, 7, 1)
  fillRect(ctx, BRASS.fill, 2, 3, 8, 11)
  fillRect(ctx, BRASS.light, 2, 3, 8, 1)
  fillRect(ctx, '#191e26', 3, 4, 6, 9)
  fillRect(ctx, STEEL.fill, 0, height - 4, width, 4)
  fillRect(ctx, STEEL.light, 0, height - 4, width, 1)
  fillRect(ctx, BRASS.light, handle, 15, 1, 4)

  const shineX = side < 0 ? CENTER - width : CENTER

  shine(canvas, isLit, shineX, FRONT.height - height)
  paintGlass(ctx, isLit)

  return canvas
}

function paintGlass(ctx: Ctx, isLit: boolean): void {
  if (!isLit) {
    return
  }

  fillRect(ctx, '#d89a4a', 3, 4, 6, 9)
  fillRect(ctx, '#ffd88c', 3, 4, 6, 4)
  fillRect(ctx, '#fff0c4', 4, 4, 4, 1)

  for (let y = 0; y < 9; y++) {
    for (let x = 0; x < 6; x++) {
      if ((x + y) % 4 === 0) {
        fillRect(ctx, '#8a5a2c', 3 + x, 4 + y, 1, 1)
      }
    }
  }
}

function bakeCabin(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(DOOR.half * 2, DOOR.height)

  fillRect(ctx, '#8a5a34', 0, 0, 24, 30)
  fillRect(ctx, '#a87242', 0, 2, 24, 11)

  for (let x = 4; x < 24; x += 5) {
    fillRect(ctx, '#6a4226', x, 2, 1, 24)
  }

  fillRect(ctx, '#5a3820', 0, 0, 3, 30)
  fillRect(ctx, '#4e301c', 21, 0, 3, 30)
  fillRect(ctx, '#fff0c4', 5, 0, 14, 1)
  fillRect(ctx, '#ffd88c', 4, 1, 16, 1)
  fillRect(ctx, BRASS.light, 3, 16, 18, 1)
  fillRect(ctx, BRASS.dark, 3, 17, 18, 1)
  fillRect(ctx, '#4a3426', 1, 26, 22, 1)
  fillRect(ctx, '#7a5a40', 0, 27, 24, 3)
  fillRect(ctx, '#957050', 5, 27, 14, 1)

  return canvas
}

function shine(canvas: HTMLCanvasElement, isLit: boolean, left: number, top: number): void {
  const { base, power, reach, tone, night } = isLit ? LIT : DARK
  const ctx = context2d(canvas)
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)

  for (let i = 0; i < canvas.width * canvas.height; i++) {
    if (!image.data[i * 4 + 3]) {
      continue
    }

    const x = left + (i % canvas.width)
    const y = top + Math.floor(i / canvas.width)
    const distance = Math.hypot((x - CENTER) * 1.1, y - (FRONT.height - LAMP_RISE))
    const dither = ((BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5) * 0.6

    const light =
      Math.round((base + power * Math.max(0, 1 - distance / reach)) * STEPS + dither) / STEPS

    for (let channel = 0; channel < 3; channel++) {
      const at = i * 4 + channel
      const lit = (image.data[at] ?? 0) * light * (tone[channel] ?? 1)
      const unlit = (night[channel] ?? 0) * Math.max(0, 1 - light)

      image.data[at] = lit + unlit
    }
  }

  ctx.putImageData(image, 0, 0)
}
