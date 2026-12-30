import { noise } from '#engine/math'
import { context2d } from '#engine/pixel'
import { createCanvas } from './backdrop'
import { lightAt } from './partyLight'
import { VEIL } from './veilShape'
import { paintSunset } from './veilSunset'

const SOURCES = [
  {
    points: [
      [38, 16],
      [52, 16],
      [66, 16],
      [30, 37],
      [44, 37],
      [58, 37],
      [72, 37],
    ],
    color: [255, 70, 155],
    blur: 12,
    power: 0.3,
  },
  {
    points: [
      [56, 56],
      [47, 65],
      [38, 74],
      [29, 83],
      [20, 92],
      [11, 101],
      [10, 105],
    ],
    color: [30, 235, 155],
    blur: 11,
    power: 0.24,
  },
] as const

export function bakeCloth(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(VEIL.width, VEIL.height)

  paintSunset(ctx)

  const image = ctx.getImageData(0, 0, VEIL.width, VEIL.height)

  for (let y = 0; y < VEIL.height; y++) {
    for (let x = 0; x < VEIL.width; x++) {
      const fold = 0.86 + Math.sin(x * 0.62 + Math.sin(y * 0.05) * 1.4) * 0.14
      const isFlaw = noise(x * 3.7 + y * 91) > 0.93
      const dust = isFlaw ? 0.85 : 1
      const light = Math.min(1, lightAt(VEIL.left + x, VEIL.top + y) + 0.1) * fold * dust

      for (let i = 0; i < 3; i++) {
        image.data[(y * VEIL.width + x) * 4 + i] =
          Math.round(((image.data[(y * VEIL.width + x) * 4 + i] ?? 0) * light) / 5) * 5
      }
    }
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

export function bakeShine(source: HTMLCanvasElement): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(VEIL.width, VEIL.height)
  const paint = context2d(source).getImageData(0, 0, VEIL.width, VEIL.height)
  const image = ctx.createImageData(VEIL.width, VEIL.height)

  for (let y = 0; y < VEIL.height; y++) {
    for (let x = 0; x < VEIL.width; x++) {
      const at = (y * VEIL.width + x) * 4
      const thin = 0.78 + Math.sin(x * 0.62 + Math.sin(y * 0.05) * 1.4 + 0.9) * 0.22
      const dither = ((x * 7 + y * 5) % 8) / 8 - 0.5

      const ink = Math.min(
        1,
        ((paint.data[at] ?? 0) + (paint.data[at + 1] ?? 0) + (paint.data[at + 2] ?? 0)) / 200,
      )

      for (let i = 0; i < 3; i++) {
        const light = SOURCES.reduce((sum, { points, color, blur, power }) => {
          const nearness = points.reduce((near, [px, py]) => {
            const squaredDistance = (px - x) ** 2 + (py - y) ** 2

            return near + Math.exp(-squaredDistance / (2 * blur ** 2))
          }, 0)

          return sum + (color[i] ?? 0) * power * Math.min(1.7, nearness)
        }, 0)

        image.data[at + i] = Math.max(
          0,
          Math.round((light * thin * (0.3 + ink * 0.7)) / 7 + dither) * 7,
        )
      }

      image.data[at + 3] = 255
    }
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}
