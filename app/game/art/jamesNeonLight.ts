import { createCanvas } from './backdrop'
import { DEN, NEON } from './jamesLayout'

type Ctx = CanvasRenderingContext2D
type Paint = (ctx: Ctx) => void

const WIDTH = 220
const HEIGHT = DEN.floor - DEN.ceiling
const SOURCE = { x: NEON.x + NEON.width / 2 - DEN.left, y: NEON.y + 4 - DEN.ceiling }
const REACH = 104
const STEPS = 14
const FILTER = [0.58, 1, 0.86]
const RIM = 0.85
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

function filterColor(level: number): number[] {
  const channels = FILTER.map((share) => 255 * (1 - (1 - share) * level))

  return [...channels, 255]
}

const bakeAssets = () => ({
  light: bakeMap((level) => [...NEON.color, 255 * level]),
  filter: bakeMap(filterColor),
  cutout: createCanvas(WIDTH, HEIGHT),
  layer: createCanvas(WIDTH, HEIGHT),
})

let assets: ReturnType<typeof bakeAssets> | undefined

function bakeMap(colorAt: (level: number) => number[]): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, HEIGHT)
  const image = ctx.createImageData(WIDTH, HEIGHT)

  for (let i = 0; i < WIDTH * HEIGHT; i++) {
    const x = i % WIDTH
    const y = Math.floor(i / WIDTH)
    const near = Math.max(0, 1 - Math.hypot(x - SOURCE.x, (y - SOURCE.y) * 1.15) / REACH) ** 1.4
    const dither = ((BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5) / STEPS
    let level: number

    if (near > 0) {
      level = Math.max(0, Math.round((near + dither) * STEPS) / STEPS)
    } else {
      level = 0
    }

    image.data.set(colorAt(level), i * 4)
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

export function castNeon(ctx: Ctx, power: number, paint: Paint): void {
  assets ??= bakeAssets()

  const {
    light,
    filter,
    cutout: [figure, figureCtx],
    layer: [lit, litCtx],
  } = assets

  figureCtx.clearRect(0, 0, WIDTH, HEIGHT)
  figureCtx.save()
  figureCtx.translate(-DEN.left, -DEN.ceiling)
  paint(figureCtx)
  figureCtx.restore()

  stamp(litCtx, 'copy', figure)
  stamp(litCtx, 'multiply', filter)
  stamp(litCtx, 'destination-in', figure)
  layOver(ctx, lit, power)

  stamp(litCtx, 'copy', figure)
  stamp(litCtx, 'destination-out', figure, 1, 1)
  stamp(litCtx, 'source-in', light)
  layOver(ctx, lit, RIM * power)
}

function stamp(
  ctx: Ctx,
  mode: GlobalCompositeOperation,
  image: HTMLCanvasElement,
  x = 0,
  y = 0,
): void {
  ctx.globalCompositeOperation = mode
  ctx.drawImage(image, x, y)
}

function layOver(ctx: Ctx, image: HTMLCanvasElement, strength: number): void {
  ctx.save()
  ctx.globalAlpha = strength
  ctx.drawImage(image, DEN.left, DEN.ceiling)
  ctx.restore()
}
