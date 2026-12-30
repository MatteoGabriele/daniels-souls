import { drawSprite, type Palette, type SpriteRows } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { cylinderTone, tin } from './tin'

type Ctx = CanvasRenderingContext2D

const HALF = 5
const HEIGHT = 15
const HOOP = 6
const RIBS = [-3, -1, 1, 3]
const LEFT = HALF + 2
const WIDTH = LEFT * 2 + 1
const LID_HALF = 6
const LID_HEIGHT = 7

export const CAN_HEIGHT = HEIGHT
export const MOUTH_DEPTH = 3

const BAG: SpriteRows = [
  '...kpk...',
  '...kgk...',
  '..kpggk..',
  '.kpgkggk.',
  'kpggggkgk',
  'kgpgggggk',
]

const BAG_COLORS: Palette = { k: '#0c0e15', g: '#30364a', p: '#6d7897' }

const bulgeAt = (dx: number, half: number, depth: number) =>
  Math.round(depth * Math.sqrt(Math.max(0, 1 - (dx / (half + 0.5)) ** 2)))

function bakeInside(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, HEIGHT)

  for (let dx = -HALF; dx <= HALF; dx++) {
    const arc = bulgeAt(dx, HALF, 1.6)

    const insideTone = Math.abs(dx) === HALF ? 2 : 5

    ctx.fillStyle = tin(insideTone)
    ctx.fillRect(LEFT + dx, 2 - arc, 1, 1)
    ctx.fillStyle = dx > 1 ? tin(1) : '#07090d'
    ctx.fillRect(LEFT + dx, 3 - arc, 1, arc * 2)
  }

  return canvas
}

function bakeFront(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, HEIGHT + 1)

  for (let dx = -HALF; dx <= HALF; dx++) {
    const top = 2 + bulgeAt(dx, HALF, 1.6)

    for (let y = top; y < HEIGHT; y++) {
      const depth = y - top
      const isCorner = y === HEIGHT - 1 && Math.abs(dx) === HALF

      if (isCorner) {
        continue
      }

      let frontTone: number

      if (y === HEIGHT - 1) {
        frontTone = 1
      } else {
        frontTone = cylinderTone(dx / HALF) + relief(dx, depth)
      }

      ctx.fillStyle = tin(frontTone)
      ctx.fillRect(LEFT + dx, y, 1, 1)
    }
  }

  return canvas
}

function relief(dx: number, depth: number): number {
  if (depth === 0) {
    return 2
  }

  if (depth === 1) {
    return -2
  }

  if (depth === HOOP) {
    return 0.8
  }

  if (depth === HOOP + 1) {
    return -1.2
  }

  return RIBS.includes(dx) ? -1 : 0
}

function lidShade(y: number, top: number, bottom: number): number {
  if (y === bottom) {
    return 1
  }

  if (y === bottom - 1) {
    return -1
  }

  return y === top ? 1 : 0
}

function bakeLid(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, LID_HEIGHT)

  for (let dx = -LID_HALF; dx <= LID_HALF; dx++) {
    const round = Math.sqrt(1 - (dx / (LID_HALF + 0.5)) ** 2)
    const top = 5 - Math.round(round * 3)
    const bottom = 4 + Math.round(round * 1.6)

    for (let y = top; y <= bottom; y++) {
      const shade = lidShade(y, top, bottom)

      ctx.fillStyle = tin(cylinderTone(dx / LID_HALF) + shade)
      ctx.fillRect(LEFT + dx, y, 1, 1)
    }
  }

  ctx.fillStyle = tin(5)
  ctx.fillRect(LEFT - 1, 0, 3, 1)
  ctx.fillStyle = tin(2)

  const handleOffsets = [-2, 2]

  for (const dx of handleOffsets) {
    ctx.fillRect(LEFT + dx, 1, 1, 2)
  }

  return canvas
}

const baked = new Map<() => HTMLCanvasElement, HTMLCanvasElement>()

function imageOf(bake: () => HTMLCanvasElement): HTMLCanvasElement {
  const image = baked.get(bake) ?? bake()

  baked.set(bake, image)

  return image
}

export const drawCanInside = (ctx: Ctx, x: number, floor: number) =>
  ctx.drawImage(imageOf(bakeInside), x - LEFT, floor - HEIGHT)

export const drawCanFront = (ctx: Ctx, x: number, floor: number) =>
  ctx.drawImage(imageOf(bakeFront), x - LEFT, floor - HEIGHT)

export const drawLid = (ctx: Ctx, x: number, bottom: number) =>
  ctx.drawImage(imageOf(bakeLid), x - LEFT, bottom - LID_HEIGHT)

export const drawBag = (ctx: Ctx, x: number, bottom: number) =>
  drawSprite(ctx, BAG, BAG_COLORS, x - 4, bottom - BAG.length)
