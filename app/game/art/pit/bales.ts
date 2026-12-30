import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { FLOOR, LEFT } from './layout'

type Ctx = CanvasRenderingContext2D
type Bale = [dx: number, rise: number, width: number, height: number, kind: number]

const KINDS = [
  { base: '#8c7a5e', light: '#b8a482', dark: '#5e4e3c' },
  { base: '#9c9484', light: '#c8c0ac', dark: '#686254' },
  { base: '#5c6c7c', light: '#8496a4', dark: '#3c4856' },
]

const BALES: Bale[] = [
  [18, 0, 32, 20, 0],
  [51, 0, 30, 20, 1],
  [82, 0, 31, 18, 2],
  [24, 20, 30, 19, 1],
  [56, 20, 31, 18, 0],
  [34, 39, 29, 18, 2],
  [398, 0, 31, 20, 1],
  [430, 0, 32, 19, 0],
  [404, 20, 32, 18, 2],
]

export function drawBales(ctx: Ctx): void {
  fillRect(ctx, 'rgba(6,4,12,.5)', LEFT + 17, FLOOR - 1, 97, 1)
  BALES.forEach((bale, i) => drawBale(ctx, bale, i * 60))
}

function drawBale(ctx: Ctx, [dx, rise, width, height, kind]: Bale, seed: number): void {
  const { base, light, dark } = KINDS[kind] ?? {
    base: '#8c7a5e',
    light: '#b8a482',
    dark: '#5e4e3c',
  }

  const left = LEFT + dx
  const top = FLOOR - rise - height

  fillRect(ctx, dark, left, top, width, height)

  for (let row = 0; row < height - 1; row += 2) {
    for (let x = 0; x < width;) {
      const pick = noise(seed + row * 17 + x)
      const long = Math.min(width - x, 3 + Math.floor(pick * 7))
      const isLoose = (x === 0 || x + long === width) && pick > 0.8
      const darkStrip = pick < 0.2 ? dark : base

      const stripColor = pick > 0.72 ? light : darkStrip
      const sticksOut = isLoose && x === 0
      const looseShift = sticksOut ? 1 : 0

      fillRect(ctx, stripColor, left + x - looseShift, top + row, long + Number(isLoose), 1)

      x += long
    }
  }

  fillRect(ctx, light, left + 1, top, width - 2, 1)

  const strapShares = [0.24, 0.74]

  for (const share of strapShares) {
    const x = left + Math.round(width * share)

    fillRect(ctx, '#2a2c36', x, top, 2, height)
    fillRect(ctx, '#8a90a0', x, top + 3, 2, 2)
  }
}
