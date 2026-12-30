import { mixColor } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { FAN } from './layout'

const { radius: RADIUS } = FAN
const SIZE = RADIUS * 2 + 1
const BLADES = 5
const BLADE_SHARE = 0.66
const SWEEP = 0.017
const ROOT = 9
const TIP = RADIUS - 1.5
const TONES = 16
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

export const FRAMES = 36

const SHAFT = Array.from({ length: TONES + 1 }, (_, i) => mixColor('#0c222c', '#9ccad8', i / TONES))

function shaftColor(x: number, y: number): string {
  const distance = Math.hypot(x + 3, y + 5)
  const far = Math.max(0, 1 - distance / (RADIUS * 1.25))
  const isRing = Math.abs(distance - 21) < 0.8 || Math.abs(distance - 30) < 0.6
  const ring = isRing ? 0.3 : 0
  const dither = ((BAYER[((y + RADIUS) & 3) * 4 + ((x + RADIUS) & 3)] ?? 0) / 16 - 0.5) / TONES

  return (
    SHAFT[Math.max(0, Math.min(TONES, Math.round((far ** 0.8 - ring + dither) * TONES)))] ??
    '#0c222c'
  )
}

function bladeColor(share: number, distance: number): string {
  const across = share / BLADE_SHARE

  if (distance > TIP - 1) {
    return '#0a0f13'
  }

  if (across < 0.05) {
    return '#86a4b2'
  }

  if (across < 0.12) {
    return '#4d5f6b'
  }

  if (across > 0.94) {
    return '#070b0e'
  }

  if (Math.abs(across - 0.5) < 0.03 && distance > ROOT + 6) {
    return '#141c22'
  }

  return mixColor('#36444e', '#10171c', Math.round(across * 6) / 6)
}

function pixelColor(x: number, y: number, turn: number): string | null {
  const distance = Math.hypot(x, y)

  if (distance > RADIUS) {
    return null
  }

  const around = (Math.atan2(y, x) - turn) / (Math.PI * 2)
  const sweep = (distance * SWEEP) / BLADES
  const place = (around + sweep + 2) * BLADES
  const share = place % 1

  if (distance > ROOT && distance < TIP && share < BLADE_SHARE) {
    return bladeColor(share, distance)
  }

  return shaftColor(x, y)
}

function bakeFrame(turn: number): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(SIZE, SIZE)
  const image = ctx.createImageData(SIZE, SIZE)

  for (let i = 0; i < SIZE * SIZE; i++) {
    const color = pixelColor((i % SIZE) - RADIUS, Math.floor(i / SIZE) - RADIUS, turn)

    if (!color) {
      continue
    }

    const value = parseInt(color.slice(1), 16)

    image.data.set([value >> 16, (value >> 8) & 255, value & 255, 255], i * 4)
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

export function bakeFanFrames() {
  const bladeAngle = (Math.PI * 2) / BLADES

  return Array.from({ length: FRAMES }, (_, i) => bakeFrame((i / FRAMES) * bladeAngle))
}
