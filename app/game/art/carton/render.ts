import { context2d, fillRect } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { cartonParts, type Carton } from './carton'
import type { Part, Side, Spot } from './faces'

type Vector = [x: number, y: number, z: number]

export interface CartonImage {
  image: HTMLCanvasElement
  originX: number
  originY: number
}

const SHEAR = 0.42
const LIGHT: Vector = [-0.42, -0.78, -0.46]
const AMBIENT = 0.3
const DIRECT = 0.78
const FALLOFF = { from: -2, slope: 0.018, most: 0.16 }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const OUTLINE = 'rgba(16,9,14,.62)'
const PAD = 6

export const renderCarton = (carton: Carton, angle = 0): CartonImage =>
  renderParts(cartonParts(carton), carton, angle)

export function renderParts(
  parts: Part[],
  { width, height, depth }: Pick<Carton, 'width' | 'height' | 'depth'>,
  angle = 0,
): CartonImage {
  const half = Math.ceil(Math.hypot(width, height) / 2 + depth * SHEAR) + PAD
  const isOnEnd = Math.abs(Math.cos(angle)) < 0.001
  const [across, up] = isOnEnd ? [height, width] : [width, height]
  const origin = { originX: half + (across % 2) / 2, originY: half + (up % 2) / 2 }
  const widthShare = Math.abs(Math.sin(angle))
  const heightShare = Math.abs(Math.cos(angle))
  const ground = (width * widthShare + height * heightShare) / 2 + 0.01
  const [canvas, ctx] = createCanvas(half * 2, half * 2)
  const pixels = ctx.createImageData(half * 2, half * 2)
  const isSolid = (x: number, y: number) => (pixels.data[(y * half * 2 + x) * 4 + 3] ?? 0) > 0

  for (let y = 0; y < half * 2; y++) {
    for (let x = 0; x < half * 2; x++) {
      const dither = ((BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5) * 0.12

      const color = colorAt(
        parts,
        x + 0.5 - origin.originX,
        y + 0.5 - origin.originY,
        angle,
        ground,
        dither,
      )

      if (color) {
        pixels.data.set([...rgbOf(color), 255], (y * half * 2 + x) * 4)
      }
    }
  }

  ctx.putImageData(pixels, 0, 0)
  ctx.fillStyle = OUTLINE

  for (let y = 0; y < half * 2 - 1; y++) {
    for (let x = 1; x < half * 2 - 1; x++) {
      const isBesideCarton = isSolid(x + 1, y) || isSolid(x - 1, y)
      const isAboveCarton = isSolid(x, y + 1)

      if (!isSolid(x, y) && (isBesideCarton || isAboveCarton)) {
        ctx.fillRect(x, y, 1, 1)
      }
    }
  }

  return { image: canvas, ...origin }
}

export function shadeCarton(sprite: CartonImage, shade: string): CartonImage {
  const ctx = context2d(sprite.image)

  ctx.globalCompositeOperation = 'source-atop'
  fillRect(ctx, shade, 0, 0, sprite.image.width, sprite.image.height)

  return sprite
}

export function drawCarton(
  ctx: CanvasRenderingContext2D,
  { image, originX, originY }: CartonImage,
  x: number,
  y: number,
): void {
  ctx.drawImage(image, Math.round(x - originX), Math.round(y - originY))
}

const rgbOf = (color: string) => {
  const channelStarts = [1, 3, 5]

  return channelStarts.map((at) => parseInt(color.slice(at, at + 2), 16))
}

function colorAt(
  parts: Part[],
  x: number,
  y: number,
  angle: number,
  ground: number,
  dither: number,
): string | undefined {
  const sin = Math.sin(angle)
  const cos = Math.cos(angle)
  const from: Vector = [x * cos + y * sin, -x * sin + y * cos, 0]
  const path: Vector = [SHEAR * (sin - cos), SHEAR * (sin + cos), 1]
  let nearest = Infinity
  let color: string | undefined

  for (const part of parts) {
    const hit = enter(part, from, path)

    if (!hit || hit.distance >= nearest || y + SHEAR * hit.distance > ground) {
      continue
    }

    nearest = hit.distance

    const { ramp, shift } = part.paint(hit.spot)
    const [nx, ny, nz] = hit.normal
    const across = nx * cos - ny * sin
    const down = nx * sin + ny * cos
    const facing = across * LIGHT[0] + down * LIGHT[1] + nz * LIGHT[2]
    const falloff = Math.min(FALLOFF.most, Math.max(0, (y - FALLOFF.from) * FALLOFF.slope))
    const light = AMBIENT + DIRECT * Math.max(0, facing) - falloff
    const brightest = ramp.length - 1
    const tone = Math.round(light * brightest + dither + shift)

    color = ramp[Math.max(0, Math.min(brightest, tone))]
  }

  return color
}

function enter(
  { at, size }: Part,
  from: Vector,
  path: Vector,
): { distance: number; normal: Vector; spot: Spot } | null {
  const slab = (axis: 0 | 1 | 2) => {
    const speed = path[axis] || 1e-9
    const ends = [-1, 1]

    const [a, b] = ends.map((end) => (at[axis] + (end * size[axis]) / 2 - from[axis]) / speed) as [
      number,
      number,
    ]

    return { axis, near: Math.min(a, b), far: Math.max(a, b) }
  }

  const slabs = [slab(0), slab(1), slab(2)]
  const { axis, near } = slabs.reduce((best, next) => (next.near > best.near ? next : best))

  const farEnds = slabs.map(({ far }) => far)
  const firstExit = Math.min(...farEnds)

  if (near > firstExit) {
    return null
  }

  const [across, down, deep] = ([0, 1, 2] as const).map(
    (i) => from[i] + path[i] * near - at[i] + size[i] / 2,
  ) as Vector

  const [width, height, depth] = size
  const outward = -Math.sign(path[axis])

  if (axis === 2) {
    return {
      distance: near,
      normal: [0, 0, -1],
      spot: { side: 'front', u: across, v: down, width, height },
    }
  }

  if (axis === 1) {
    return {
      distance: near,
      normal: [0, outward, 0],
      spot: { side: outward < 0 ? 'top' : 'bottom', u: across, v: deep, width, height: depth },
    }
  }

  const side: Side = outward > 0 ? 'side' : 'left'

  return {
    distance: near,
    normal: [outward, 0, 0],
    spot: { side, u: deep, v: down, width: depth, height },
  }
}
