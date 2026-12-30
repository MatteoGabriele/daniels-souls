import { WORLD_HEIGHT } from '../constants'
import type { Point } from '../level'
import { DEN, HEAP, HOVER, TUBE } from './jamesLayout'
import { JAMES_STRING } from './jamesString'

type Ctx = CanvasRenderingContext2D
type Tint = [number, number, number]

const COLD: Tint = [4, 16, 20]
const WARM: Tint = [38, 22, 6]

export const JAMES_LIGHTS = [
  { x: TUBE.x, y: TUBE.y + 26, radius: 90, strength: 0.26, tint: COLD },
  { x: TUBE.x - 6, y: DEN.floor - 4, radius: 56, strength: 0.14, tint: COLD },
  { x: DEN.left - 6, y: DEN.ceiling + 14, radius: 64, strength: 0.34, tint: WARM },
]

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]
const STEPS = 28
const REACH = 176
const DARK = 0.1
const TUBE_POWER = 0.62
const BULB = { reach: 84, power: 0.55 }
const CANDLE: Tint = [1.16, 0.98, 0.72]
const NIGHT: Tint = [12, 8, 26]
const TONE: Tint = [0.96, 0.98, 1.06]

export function lightHeap(ctx: Ctx, strength: number, bulbs: Point[] = JAMES_STRING.bulbs): void {
  const { width } = HEAP
  const image = ctx.getImageData(0, 0, width, WORLD_HEIGHT)

  for (let i = 0; i < width * WORLD_HEIGHT; i++) {
    const at = i * 4

    if (!image.data[at + 3]) {
      continue
    }

    const x = i % width
    const y = Math.floor(i / width)
    const cold = levelAt(x, y, strength)
    const warm = Math.min(1 - cold, stepped(bulbLightAt(bulbs, x, y) * strength, x, y))

    TONE.forEach((tone, channel) => {
      const light = cold * tone + warm * (CANDLE[channel] ?? 1)

      const lit = (image.data[at + channel] ?? 0) * light
      const unlit = (NIGHT[channel] ?? 0) * (1 - cold - warm)

      image.data[at + channel] = lit + unlit
    })
  }

  ctx.putImageData(image, 0, 0)
}

function levelAt(x: number, y: number, strength: number): number {
  const distance = Math.hypot(x + DEN.left - HOVER.x, (y - HOVER.y) * 0.8)

  return stepped(DARK + TUBE_POWER * strength * Math.max(0, 1 - distance / REACH) ** 1.25, x, y)
}

function bulbLightAt(bulbs: Point[], x: number, y: number): number {
  const distances = bulbs.map((bulb) => Math.hypot(x + DEN.left - bulb.x, y - bulb.y))
  const nearest = Math.min(...distances)

  return BULB.power * Math.max(0, 1 - nearest / BULB.reach)
}

function stepped(light: number, x: number, y: number): number {
  const dither = (BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16 - 0.5

  return Math.max(0, Math.min(1, Math.round(light * STEPS + dither) / STEPS))
}
