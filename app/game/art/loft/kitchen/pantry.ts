import { fillRect, mixColor } from '#engine/pixel'
import { FLOOR, PANTRY } from './layout'

type Ctx = CanvasRenderingContext2D
type Item = readonly [dx: number, width: number, height: number, color: string, label: string]

interface Box {
  dx: number
  bottom: number
  width: number
  height: number
  wood: string
  items: Item[]
}

const BOXES: Box[] = [
  {
    dx: 0,
    bottom: FLOOR,
    width: 33,
    height: 13,
    wood: '#8a6240',
    items: [
      [2, 6, 7, '#c8a878', '#8a6a44'],
      [9, 5, 8, '#d8d0bc', '#b04a30'],
      [16, 4, 6, '#b04a30', '#f0d8a0'],
      [21, 4, 6, '#b04a30', '#f0d8a0'],
      [26, 5, 5, '#e09a40', '#f8c880'],
    ],
  },
  {
    dx: 3,
    bottom: FLOOR - 13,
    width: 26,
    height: 12,
    wood: '#a07850',
    items: [
      [2, 4, 8, '#3a72c0', '#f0e0b0'],
      [6, 4, 7, '#3a72c0', '#f0e0b0'],
      [12, 4, 6, '#7a2c24', '#e8b0a0'],
      [17, 3, 5, '#5a8a48', '#d8e8b0'],
      [21, 3, 7, '#d8b050', '#fff0c0'],
    ],
  },
  {
    dx: -1,
    bottom: FLOOR - 25,
    width: 21,
    height: 11,
    wood: '#74543a',
    items: [
      [2, 6, 7, '#d8602c', '#ffd070'],
      [9, 4, 5, '#8a96a2', '#d84a3a'],
      [14, 4, 5, '#8a96a2', '#4a9a58'],
    ],
  },
]

export function drawPantry(ctx: Ctx): void {
  for (const box of BOXES) {
    drawBox(ctx, box)
  }

  drawGarlic(ctx, PANTRY.x + 25)
  drawBananas(ctx, PANTRY.x + 5, FLOOR - 36)
}

function drawBox(ctx: Ctx, { dx, bottom, width, height, wood, items }: Box): void {
  const x = PANTRY.x + dx
  const top = bottom - height

  fillRect(ctx, 'rgba(0,0,0,.35)', x + 1, top + 1, width + 1, height - 1)
  fillRect(ctx, wood, x, top, width, height)
  fillRect(ctx, mixColor(wood, '#ffffff', 0.25), x, top, width, 1)
  fillRect(ctx, '#1c1410', x + 1, top + 1, width - 2, height - 3)
  fillRect(ctx, mixColor(wood, '#000000', 0.35), x, bottom - 1, width, 1)

  for (const [left, size, tall, color, label] of items) {
    fillRect(ctx, color, x + left, bottom - 2 - tall, size, tall)
    fillRect(ctx, mixColor(color, '#ffffff', 0.3), x + left, bottom - 2 - tall, size, 1)
    fillRect(ctx, label, x + left + 1, bottom - tall + 1, size - 2, 2)
  }
}

function drawGarlic(ctx: Ctx, x: number): void {
  fillRect(ctx, '#b89a60', x, 121, 1, 14)

  for (let i = 0; i < 4; i++) {
    fillRect(ctx, '#f0e8dc', x - 1 + (i % 2), 123 + i * 3, 2, 2)
    fillRect(ctx, '#c0a8b0', x - 1 + (i % 2), 124 + i * 3, 1, 1)
  }
}

function drawBananas(ctx: Ctx, x: number, bottom: number): void {
  for (const [dx, dy, width] of [
    [0, 3, 2],
    [1, 2, 7],
    [3, 1, 6],
    [8, 3, 2],
  ] as const) {
    const bananaColor = dy === 1 ? '#c89a28' : '#f0cc48'

    fillRect(ctx, bananaColor, x + dx, bottom - dy, width, 1)
  }
}
