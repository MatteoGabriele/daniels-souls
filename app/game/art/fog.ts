import { noise } from '#engine/math'
import { ROWS, TILE } from '../constants'
import { BAY_TOP_ROW, DATA_CENTER_WALL_COL } from '../level'
import { BAY } from './dataCenterFront'
import type { World } from '../world'
import { createCanvas } from './backdrop'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

interface FogLayer {
  texture: HTMLCanvasElement
  mask: HTMLCanvasElement
  speed: number
}

export interface FogArt {
  back: FogLayer
  front: FogLayer
  scratch: HTMLCanvasElement
  ctx: Ctx
}

interface FogShape {
  seed: number
  speed: number
  strength: number
  half: number
  spill: number
  thin: number
}

const FLOOR = (ROWS - 2) * TILE
const TOP = 34
const WIDTH = 380
const HEIGHT = FLOOR + 5 - TOP
const TILE_SIZE = 384
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const ROOM_LEFT = (DATA_CENTER_WALL_COL + 1) * TILE
export const FOG_CENTER = ROOM_LEFT + 42
const LEFT = FOG_CENTER - WIDTH / 2
const BAY_TOP = BAY_TOP_ROW * TILE
const COLOR = { low: [96, 108, 134], high: [206, 216, 232] } as const
const BACK: FogShape = { seed: 3, speed: 5, strength: 0.8, half: 74, spill: 68, thin: 0.3 }
const FRONT: FogShape = { seed: 71, speed: -8, strength: 1, half: 48, spill: 64, thin: 0.72 }

const smooth = (t: number) => t * t * (3 - 2 * t)
const clamp = (value: number) => Math.max(0, Math.min(1, value))

function cloud(x: number, y: number, size: number, seed: number): number {
  const cells = TILE_SIZE / size
  const col = Math.floor(x / size)
  const row = Math.floor(y / (size * 0.6))
  const tx = smooth(x / size - col)
  const ty = smooth(y / (size * 0.6) - row)

  const at = (dx: number, dy: number) => {
    const cell = (col + dx) % cells

    return noise(cell * 7.13 + (row + dy) * 31.7 + seed)
  }

  const upper = at(0, 0) + (at(1, 0) - at(0, 0)) * tx
  const lower = at(0, 1) + (at(1, 1) - at(0, 1)) * tx

  return upper + (lower - upper) * ty
}

function bakeTexture({ seed, thin }: FogShape): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(TILE_SIZE, HEIGHT)
  const image = ctx.createImageData(TILE_SIZE, HEIGHT)

  for (let y = 0; y < HEIGHT; y++) {
    for (let x = 0; x < TILE_SIZE; x++) {
      const large = cloud(x, y, 64, seed) * 0.45
      const medium = cloud(x, y, 32, seed + 11) * 0.3
      const small = cloud(x, y, 16, seed + 23) * 0.17
      const tiny = cloud(x, y, 8, seed + 37) * 0.08
      const density = large + medium + small + tiny
      const dither = (BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5
      const puff = clamp(Math.round(clamp((density - 0.25) * 2) * 12 + dither) / 12)
      const i = (y * TILE_SIZE + x) * 4

      for (let channel = 0; channel < 3; channel++) {
        image.data[i + channel] =
          (COLOR.low[channel] ?? 0) +
          ((COLOR.high[channel] ?? 0) - (COLOR.low[channel] ?? 0)) * puff
      }

      image.data[i + 3] = 255 * (thin + puff * (1 - thin))
    }
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

function roomDensity(x: number, y: number, { half, seed }: FogShape): number {
  const depth = (y - TOP) / HEIGHT
  const reach = half + 50 * depth ** 4 + 8 * Math.sin(y * 0.07 + seed)
  const distance = Math.abs(x - FOG_CENTER) / reach
  const edge = smooth(clamp((1.4 - distance) / 1.15))

  return edge * (1 - 0.6 * smooth(clamp((distance - 0.5) / 0.9)) * (1 - depth))
}

function bayDensity(x: number, y: number, { spill, seed }: FogShape): number {
  const outside = Math.max(0, BAY.left - x) / spill

  const drop = (FLOOR - BAY_TOP) * smooth(clamp(outside * 1.3))
  const wave = 2 * Math.sin(x * 0.15 + seed)
  const top = BAY_TOP + drop + wave

  const depth = smooth(clamp((y - top) / 8))
  const fade = 1 - smooth(clamp(outside))

  return depth * fade
}

function bakeMask(shape: FogShape): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, HEIGHT)
  const image = ctx.createImageData(WIDTH, HEIGHT)

  for (let row = 0; row < HEIGHT; row++) {
    for (let col = 0; col < WIDTH; col++) {
      const x = LEFT + col
      const y = TOP + row
      const density = x < ROOM_LEFT ? bayDensity(x, y, shape) : roomDensity(x, y, shape)

      image.data[(row * WIDTH + col) * 4 + 3] = 255 * density * shape.strength
    }
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

const bakeLayer = (shape: FogShape): FogLayer => ({
  texture: bakeTexture(shape),
  mask: bakeMask(shape),
  speed: shape.speed,
})

export function bakeFog(): FogArt {
  const [scratch, ctx] = createCanvas(WIDTH, HEIGHT)

  return { back: bakeLayer(BACK), front: bakeLayer(FRONT), scratch, ctx }
}

export function drawFog(
  ctx: Ctx,
  art: FogArt,
  world: World,
  viewX: number,
  place: 'back' | 'front',
): void {
  if (world.fog <= 0 || viewX > LEFT + WIDTH || viewX + viewport.width < LEFT) {
    return
  }

  const layer = art[place]
  const drift = Math.round((((world.clock * layer.speed) % TILE_SIZE) + TILE_SIZE) % TILE_SIZE)

  art.ctx.globalCompositeOperation = 'copy'
  art.ctx.drawImage(layer.texture, -drift, 0)
  art.ctx.globalCompositeOperation = 'source-over'
  art.ctx.drawImage(layer.texture, TILE_SIZE - drift, 0)
  art.ctx.globalCompositeOperation = 'destination-in'
  art.ctx.drawImage(layer.mask, 0, 0)
  ctx.globalAlpha = world.fog
  ctx.drawImage(art.scratch, LEFT, TOP)
  ctx.globalAlpha = 1
}
