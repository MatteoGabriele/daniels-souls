import { noise } from '#engine/math'
import { fillEllipse, fillRect } from '#engine/pixel'
import { VEIL } from './veilShape'

type Ctx = CanvasRenderingContext2D

const SKY = ['#3a2a5c', '#6a3468', '#a8446a', '#d8605c', '#f08a50', '#f8b85a']

export function paintSunset(ctx: Ctx): void {
  const horizon = 76

  for (let y = 0; y < horizon; y++) {
    const band = (y / horizon) * (SKY.length - 1)

    for (let x = 0; x < VEIL.width; x++) {
      const dither = (x + y) % 2 ? 0.25 : 0.7
      const step = Math.floor(band + dither)

      fillRect(ctx, SKY[Math.min(SKY.length - 1, step)] ?? '#f8b85a', x, y, 1, 1)
    }
  }

  fillEllipse(ctx, 50, horizon - 12, 17, 17, '#ffe08a')

  for (const [dy, thick] of [
    [8, 1],
    [3, 2],
    [-2, 3],
  ] as const) {
    fillRect(ctx, '#f08a50', 32, horizon - 1 - dy - thick, 38, thick)
  }

  fillRect(ctx, '#2a5a7a', 0, horizon, VEIL.width, 26)

  for (let i = 0; i < 40; i++) {
    const waveColor = i % 3 ? '#f8b85a' : '#4a8aa0'

    fillRect(ctx, waveColor, 50 + (noise(i) - 0.5) * (18 + i), horizon + (i % 25), 5, 1)
  }

  for (let x = 0; x < VEIL.width; x++) {
    const shore = horizon + 24 + Math.round(Math.sin(x * 0.07) * 3)

    fillRect(ctx, '#e8dcc0', x, shore, 1, 1)
    fillRect(ctx, '#c8945a', x, shore + 1, 1, VEIL.height - shore)
  }

  paintPalm(ctx, 14, 74, 1)
  paintPalm(ctx, 80, 52, -1)

  for (const [x, y] of [
    [36, 20],
    [44, 26],
    [60, 17],
  ] as const) {
    fillRect(ctx, '#3a2444', x, y, 2, 1)
    fillRect(ctx, '#3a2444', x + 2, y + 1, 1, 1)
    fillRect(ctx, '#3a2444', x + 3, y, 2, 1)
  }
}

function paintPalm(ctx: Ctx, foot: number, height: number, side: number): void {
  const base = 108
  const bend = (step: number) => side * (step / height) ** 2 * 11

  for (let step = 0; step < height; step++) {
    fillRect(ctx, '#2c1c34', foot + bend(step), base - step, 3, 1)
  }

  for (const [dx, dy] of [
    [-1, -0.1],
    [-0.8, -0.6],
    [-0.1, -0.9],
    [0.7, -0.7],
    [1, -0.1],
    [0.8, 0.4],
    [-0.8, 0.4],
  ] as const) {
    for (let step = 0; step < 20; step++) {
      const droop = (step / 20) ** 2 * 12
      const x = foot + 1 + bend(height) + dx * step
      const y = base - height + dy * step * 0.7 + droop

      const trunkWidth = step < 14 ? 3 : 1

      fillRect(ctx, '#2c1c34', x, y, 2, trunkWidth)
    }
  }
}
