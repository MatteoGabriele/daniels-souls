import { materialOf, type Material, type Materials } from './model.ts'
import type { Rgb } from './png.ts'
import type { TracedPixel } from './trace.ts'
import { clamp } from '../math/index.ts'

export interface ShadeStyle {
  /** The number of tones of each material, from 2 to 6. */
  tones: number
  /** The strength of the bumps, from 0 to 1. */
  texture: number
  /** The number of times that single pixels change to the tone around them. */
  smoothing: number
  /** The strength of the light on the right edge, from 0 to 1. */
  rim: number
  rimColor: string
}

type Pixels = readonly (TracedPixel | null)[]

const TONE_STEPS: Readonly<Record<number, readonly number[]>> = {
  2: [2, 4],
  3: [1, 3, 4.6],
  4: [1, 2.6, 3.8, 5],
  5: [0, 2, 3, 4, 5.2],
  6: [0, 1, 2, 3, 4, 5.4],
}

const LAST_TONE = 6
const BLACK = '#000000'
const EDGE_DEPTH = 1.6
const RIM_DEPTH = 7
const RIM_SHARE = 0.42
const MIN_RIM = 0.12
const OWN_VOTE = 1.5

function toRgb(color: string): Rgb {
  const channel = (start: number): number => parseInt(color.slice(start, start + 2), 16)

  return [channel(1), channel(3), channel(5)]
}

function tonesOf({ ramp, isExact }: Material, count: number): readonly string[] {
  const steps = TONE_STEPS[count]

  if (isExact || !steps || steps.length >= ramp.length) {
    return ramp
  }

  return steps.map((step) => ramp[Math.round((step / LAST_TONE) * (ramp.length - 1))] ?? BLACK)
}

/** Turns the light of each pixel into one of the few tones of its material. */
export function shadePixels(
  pixels: Pixels,
  materials: Materials,
  width: number,
  style: ShadeStyle,
): (Rgb | null)[] {
  const tones = new Map(
    Object.entries(materials).map(([key, material]) => [key, tonesOf(material, style.tones)]),
  )

  const rampOf = (key: string): readonly string[] => tones.get(key) ?? []

  let levels = pixels.map((pixel) => {
    if (!pixel) {
      return -1
    }

    const light = pixel.plain + (pixel.bumpy - pixel.plain) * style.texture

    return Math.floor(clamp(light, 0, 0.999) * rampOf(pixel.key).length)
  })

  for (let pass = 0; pass < style.smoothing; pass++) {
    levels = smoothLevels(levels, pixels, materials, width)
  }

  const colors: (Rgb | null)[] = pixels.map((pixel, index) => {
    if (!pixel) {
      return null
    }

    if (isBehind(pixels, index, width, pixel)) {
      const { ramp, line = ramp[1] ?? BLACK } = materialOf(materials, pixel.key)

      return toRgb(line)
    }

    const color = rampOf(pixel.key)[levels[index] ?? 0] ?? BLACK

    return addRim(toRgb(color), pixel, pixels[index + 1], style)
  })

  return colors
}

function smoothLevels(
  levels: readonly number[],
  pixels: Pixels,
  materials: Materials,
  width: number,
): number[] {
  const around = [-width - 1, -width, -width + 1, -1, 1, width - 1, width, width + 1]

  const smoothed = levels.map((own, index) => {
    const pixel = pixels[index]

    if (!pixel || materialOf(materials, pixel.key).isExact) {
      return own
    }

    const votes = new Map([[own, OWN_VOTE]])

    for (const offset of around) {
      const near = pixels[index + offset]
      const level = levels[index + offset]

      if (level === undefined || near?.key !== pixel.key || near.part !== pixel.part) {
        continue
      }

      votes.set(level, (votes.get(level) ?? 0) + 1)
    }

    const mostVotesFirst = [...votes].toSorted(([, countA], [, countB]) => countB - countA)
    const [winner = own] = mostVotesFirst.map(([level]) => level)

    return winner
  })

  return smoothed
}

function isBehind(
  pixels: Pixels,
  index: number,
  width: number,
  { part, depth }: TracedPixel,
): boolean {
  const neighbours = [index - 1, index + 1, index - width, index + width]

  const isHidden = neighbours.some((place) => {
    const near = pixels[place]

    return near && near.part !== part && near.depth < depth - EDGE_DEPTH
  })

  return isHidden
}

function addRim(
  color: Rgb,
  pixel: TracedPixel,
  right: TracedPixel | null | undefined,
  style: ShadeStyle,
): Rgb {
  const isRim = pixel.rim > MIN_RIM && (!right || right.depth > pixel.depth + RIM_DEPTH)
  const share = isRim ? RIM_SHARE * style.rim : 0
  const rim = toRgb(style.rimColor)

  const mix = (channel: 0 | 1 | 2): number =>
    Math.round(color[channel] * (1 - share) + rim[channel] * share)

  return [mix(0), mix(1), mix(2)]
}
