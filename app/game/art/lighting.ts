import { TILE } from '../constants'
import { exitDoor, graveSpot } from '../level'
import { DECK_CENTER, DECK_SIGN_Y, DECK_WATER_Y } from './poolDeck'
import { BACK_DOOR_X, GATE_X } from './yard'

interface Light {
  x: number
  y: number
  radius: number
  strength: number
  tint: [number, number, number]
}

interface DarkZone {
  from: number
  to: number
}

const SUNSET_LIGHT = 0.32
const DARK_LIGHT = 0.14
const DARK_EDGE = 6 * TILE
const DARK_ZONES: DarkZone[] = [
  { from: 38 * TILE, to: 72 * TILE },
  { from: 146 * TILE, to: 174 * TILE },
]
const MAX_LIGHT = 0.95
const SUNSET_TINT: [number, number, number] = [12, 4, 26]
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

const LIGHTS: Light[] = [
  { x: BACK_DOOR_X, y: 124, radius: 70, strength: 0.4, tint: [50, 26, 0] },
  { x: GATE_X, y: 130, radius: 60, strength: 0.4, tint: [46, 24, 0] },
  { x: graveSpot.x, y: graveSpot.y - 10, radius: 40, strength: 0.12, tint: [10, 14, 40] },
  { x: 16 * TILE + 80, y: 44, radius: 90, strength: 0.12, tint: [24, 12, 50] },
  { x: 84 * TILE, y: 60, radius: 110, strength: 0.15, tint: [50, 20, 0] },
  { x: 102 * TILE, y: 40, radius: 100, strength: 0.12, tint: [40, 20, 6] },
  { x: 127 * TILE, y: 150, radius: 150, strength: 0.12, tint: [0, 20, 30] },
  { x: DECK_CENTER, y: DECK_SIGN_Y + 6, radius: 100, strength: 0.14, tint: [24, 12, 50] },
  { x: DECK_CENTER, y: DECK_WATER_Y + 12, radius: 220, strength: 0.12, tint: [0, 18, 32] },
  { x: exitDoor.x, y: exitDoor.y - 40, radius: 60, strength: 0.25, tint: [14, 14, 30] },
]

export function applyLighting(ctx: CanvasRenderingContext2D, width: number, height: number): void {
  const image = ctx.getImageData(0, 0, width, height)
  const light = new Float32Array(width * height)
  const tint = new Float32Array(width * height * 3)
  const ambient = Array.from({ length: width }, (_, x) => 1 - darkness(x) * (1 - DARK_LIGHT / SUNSET_LIGHT))
  for (let i = 0; i < light.length; i++) {
    const y = Math.floor(i / width)
    const scale = ambient[i % width] ?? 1
    light[i] = (SUNSET_LIGHT + (y / height) * 0.08) * scale
    tint[i * 3] = SUNSET_TINT[0] * scale
    tint[i * 3 + 1] = SUNSET_TINT[1] * scale
    tint[i * 3 + 2] = SUNSET_TINT[2] * scale
  }
  for (const source of LIGHTS) addLight(source, light, tint, width, height)
  shade(image.data, light, tint, width)
  ctx.putImageData(image, 0, 0)
}

function darkness(x: number): number {
  let amount = 0
  for (const zone of DARK_ZONES) {
    const inside = Math.min(x - zone.from, zone.to - x) / DARK_EDGE
    amount = Math.max(amount, Math.min(1, Math.max(0, inside)))
  }
  return amount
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
    const level = Math.max(0, Math.min(MAX_LIGHT, Math.round(((light[i] ?? 0) + dither) * 8) / 8))
    for (let channel = 0; channel < 3; channel++) {
      pixels[p + channel] = (pixels[p + channel] ?? 0) * level + (tint[i * 3 + channel] ?? 0)
    }
  }
}
