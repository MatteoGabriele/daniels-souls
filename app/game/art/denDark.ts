import { TILE, WORLD_HEIGHT } from '../constants'
import { ARCHIVE, PARTY_END_COL } from '../level'
import { createCanvas } from './backdrop'
import { DEN_GLOWS } from './denLights'

const LEFT = (ARCHIVE.left + 1) * TILE
const EDGE = 150
const WIDTH = (PARTY_END_COL + 1) * TILE - LEFT + EDGE
const MOST = 0.74
const FADE = 170
const SHADES = 14
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

let darkness: HTMLCanvasElement | undefined

export function drawDenDark(ctx: CanvasRenderingContext2D): void {
  darkness ??= bakeDarkness()
  ctx.drawImage(darkness, LEFT, 0)
}

function bakeDarkness(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(WIDTH, WORLD_HEIGHT)
  const image = ctx.createImageData(WIDTH, WORLD_HEIGHT)

  for (let y = 0; y < WORLD_HEIGHT; y++) {
    for (let x = 0; x < WIDTH; x++) {
      const dither = (BAYER[(y & 3) * 4 + (x & 3)] ?? 0) / 16

      image.data[(y * WIDTH + x) * 4 + 3] =
        (Math.floor(shadeAt(x, y) * SHADES + dither) / SHADES) * 255
    }
  }

  ctx.putImageData(image, 0, 0)

  return canvas
}

function shadeAt(x: number, y: number): number {
  const depth = Math.min(1, (WIDTH - x) / FADE)

  const glow = Math.max(
    ...DEN_GLOWS.map((light) => {
      const distance = Math.hypot(x + LEFT - light.x, (y - light.y) * 1.2)

      return Math.max(0, 1 - distance / light.radius) ** 0.6 * light.power
    }),
  )

  return depth * MOST * (1 - glow)
}
