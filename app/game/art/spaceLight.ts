import { context2d } from '#engine/pixel'
import type { Point } from '../level'

export interface Block {
  x: number
  y: number
  width: number
  height: number
}

export interface Space {
  width: number
  height: number
  blocks: Block[]
}

export type Rgb = readonly [number, number, number]

export interface Lamp {
  map: Float32Array
  power: number
  tint: Rgb
}

export interface LitLayer {
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const DITHER = 0.09
const LEVELS = 14
const FAINTEST = 0.03
const FALLOFF = 1.7
const SHADOW = 0.14
const BLACK: Rgb = [0, 0, 0]

const contains = ({ x, y, width, height }: Block, point: Point) =>
  point.x >= x && point.x < x + width && point.y >= y && point.y < y + height

function crossing(from: number, to: number, low: number, high: number): [number, number] {
  const distance = to - from

  if (distance === 0) {
    if (from >= low && from <= high) {
      return [0, 1]
    }

    return [1, 0]
  }

  const a = (low - from) / distance
  const b = (high - from) / distance

  return a < b ? [a, b] : [b, a]
}

function isBetween(block: Block, lamp: Point, point: Point): boolean {
  const [enterX, leaveX] = crossing(lamp.x, point.x, block.x, block.x + block.width)
  const [enterY, leaveY] = crossing(lamp.y, point.y, block.y, block.y + block.height)

  return Math.max(0, enterX, enterY) < Math.min(1, leaveX, leaveY)
}

function litSide(block: Block, lamp: Point, point: Point): number {
  let side: number

  if (lamp.x < point.x) {
    side = point.x - block.x
  } else {
    side = block.x + block.width - 1 - point.x
  }

  const top = lamp.y < point.y ? point.y - block.y : Infinity

  return Math.max(0.12, 0.8 - Math.min(side, top) * 0.11)
}

function shadeAt(blocks: Block[], lamp: Point, point: Point): number {
  const remaining = blocks.reduce((light, block) => {
    if (contains(block, point)) {
      return light * litSide(block, lamp, point)
    }

    return isBetween(block, lamp, point) ? light * SHADOW : light
  }, 1)

  return remaining
}

function edgeFade({ width, height }: Space, { x, y }: Point): number {
  const left = x / 16
  const right = (width - 1 - x) / 16
  const top = (y + 3) / 10
  const bottom = (height - y) / 5

  return Math.max(0, Math.min(1, left, right, top, bottom))
}

export function bakeLamp(space: Space, lamp: Point, radius: number): Float32Array {
  const lightMap = Float32Array.from({ length: space.width * space.height }, (_, i) => {
    const point = { x: i % space.width, y: Math.floor(i / space.width) }
    const distance = Math.hypot(point.x - lamp.x, (point.y - lamp.y) * 1.15) / radius

    if (distance < 1) {
      return (1 - distance) ** FALLOFF * shadeAt(space.blocks, lamp, point) * edgeFade(space, point)
    }

    return 0
  })

  return lightMap
}

export function createLitLayer({ width, height }: Space): LitLayer {
  const canvas = document.createElement('canvas')

  canvas.width = width
  canvas.height = height
  canvas.getContext('2d', { willReadFrequently: true })

  return { canvas, ctx: context2d(canvas) }
}

function levelAt(raw: number, cell: number): number {
  if (raw <= FAINTEST) {
    return 0
  }

  const light = raw - FAINTEST
  const dither = ((BAYER[cell] ?? 0) / 16 - 0.5) * DITHER * Math.min(1, light * 9)

  return Math.max(0, Math.round((light + dither) * LEVELS) / LEVELS)
}

export function lightLayer({ canvas, ctx }: LitLayer, lamps: Lamp[], darkest = BLACK): void {
  const image = ctx.getImageData(0, 0, canvas.width, canvas.height)
  const pixels = image.data

  for (let i = 0; i < canvas.width * canvas.height; i++) {
    const cell = (Math.floor(i / canvas.width) & 3) * 4 + ((i % canvas.width) & 3)
    let red = 0
    let green = 0
    let blue = 0

    for (const { map, power, tint } of lamps) {
      const level = levelAt((map[i] ?? 0) * power, cell)

      red += level * tint[0]
      green += level * tint[1]
      blue += level * tint[2]
    }

    const p = i * 4

    pixels[p] = Math.max(darkest[0], (pixels[p] ?? 0) * Math.min(1, red))
    pixels[p + 1] = Math.max(darkest[1], (pixels[p + 1] ?? 0) * Math.min(1, green))
    pixels[p + 2] = Math.max(darkest[2], (pixels[p + 2] ?? 0) * Math.min(1, blue))
  }

  ctx.putImageData(image, 0, 0)
}
