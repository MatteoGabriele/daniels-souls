import { TILE } from '../constants'
import { areaAt, exitDoor, jukeboxes } from '../level'

interface Light {
  x: number
  y: number
  radius: number
  strength: number
  tint: [number, number, number]
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

const LIGHTS: Light[] = [
  ...jukeboxes.map((box): Light => ({ x: box.x, y: box.y - 14, radius: 90, strength: 0.7, tint: [80, 40, 0] })),
  { x: 120, y: 44, radius: 140, strength: 0.5, tint: [80, 0, 40] },
  { x: 68 * TILE, y: 50, radius: 130, strength: 0.45, tint: [70, 10, 40] },
  { x: 109 * TILE, y: 30, radius: 170, strength: 0.5, tint: [40, 10, 70] },
  { x: exitDoor.x, y: exitDoor.y - 40, radius: 70, strength: 0.4, tint: [20, 20, 40] },
  { x: 90 * TILE, y: 40, radius: 90, strength: 0.25, tint: [20, 30, 50] },
]

export function applyLighting(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const image = ctx.getImageData(0, 0, width, height)
  const light = new Float32Array(width * height)
  const tint = new Float32Array(width * height * 3)
  for (let i = 0; i < light.length; i++) {
    light[i] = areaAt(i % width) === 'bar' ? 0.42 : 0.55
    tint[i * 3] = 4
    tint[i * 3 + 1] = 8
    tint[i * 3 + 2] = 24
  }
  for (const source of LIGHTS) addLight(source, light, tint, width, height)
  shade(image.data, light, tint, width)
  ctx.putImageData(image, 0, 0)
}

function addLight(source: Light, light: Float32Array, tint: Float32Array, width: number, height: number): void {
  const left = Math.max(0, Math.floor(source.x - source.radius))
  const right = Math.min(width - 1, Math.ceil(source.x + source.radius))
  const top = Math.max(0, Math.floor(source.y - source.radius))
  const bottom = Math.min(height - 1, Math.ceil(source.y + source.radius))
  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const distance = Math.hypot(x - source.x, (y - source.y) * 1.25)
      if (distance >= source.radius) continue
      const amount = source.strength * (1 - distance / source.radius)
      const i = y * width + x
      light[i] = (light[i] ?? 0) + amount
      for (let channel = 0; channel < 3; channel++) tint[i * 3 + channel] = (tint[i * 3 + channel] ?? 0) + (source.tint[channel] ?? 0) * amount
    }
  }
}

function shade(pixels: Uint8ClampedArray, light: Float32Array, tint: Float32Array, width: number): void {
  for (let i = 0; i < light.length; i++) {
    const p = i * 4
    if (!pixels[p + 3]) continue
    const x = i % width
    const y = Math.floor(i / width)
    const dither = ((BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5) * 0.16
    const level = Math.max(0, Math.round(((light[i] ?? 0) + dither) * 8) / 8)
    for (let channel = 0; channel < 3; channel++) {
      pixels[p + channel] = (pixels[p + channel] ?? 0) * level + (tint[i * 3 + channel] ?? 0)
    }
  }
}
