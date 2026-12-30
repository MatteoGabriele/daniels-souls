import { noise } from '#engine/math'
import { addGlow, fillRect, mixColor, type SpriteRows } from '#engine/pixel'
import { NOTICE, NOTICE_LAMP } from './layout'
import { drawPlate } from './plating'

type Ctx = CanvasRenderingContext2D

const { x: X, y: Y, width: WIDTH, height: HEIGHT } = NOTICE
const FOLD = { x: 12, y: 7 }
const STAIN = { x: 20, y: 12, radius: 4 }
const TORN = WIDTH + HEIGHT - 4
const CURL = 2

const LINES: { rows: SpriteRows; dx: number; dy: number; ink: string }[] = [
  {
    rows: [
      '##..###..#..#.###.###',
      '#.#.#.#..##.#.#.#..#.',
      '#.#.#.#..#.##.#.#..#.',
      '##..###..#..#.###..#.',
    ],
    dx: 2,
    dy: 3,
    ink: '#2e2a28',
  },
  {
    rows: [
      '#.#.##..##...#..###.###',
      '#.#.#.#.#.#.#.#..#..##.',
      '#.#.##..#.#.###..#..#..',
      '###.#...##..#.#..#..###',
    ],
    dx: 1,
    dy: 9,
    ink: '#6c1e1c',
  },
]

export function drawNotice(ctx: Ctx): void {
  for (let dy = 0; dy < HEIGHT; dy++) {
    for (let dx = 0; dx < WIDTH; dx++) {
      if (!isPaper(dx, dy)) {
        continue
      }

      const shadowDrop = dy > HEIGHT - 7 ? 2 : 1

      fillRect(ctx, 'rgba(4,5,8,.5)', X + dx + 1, Y + dy + shadowDrop, 1, 1)
    }
  }

  for (let dy = 0; dy < HEIGHT; dy++) {
    for (let dx = 0; dx < WIDTH; dx++) {
      if (isPaper(dx, dy)) {
        fillRect(ctx, paperTone(dx, dy), X + dx, Y + dy, 1, 1)
      }
    }
  }

  for (const { rows, dx, dy, ink } of LINES) {
    drawInk(ctx, rows, dx, dy, ink)
  }

  drawCurl(ctx)
  drawTape(ctx)
  drawLampHousing(ctx)
}

function isPaper(dx: number, dy: number): boolean {
  if (dx + dy > TORN + noise(dx * 2.7) * 2.4) {
    return false
  }

  if (dx < CURL - (HEIGHT - 1 - dy)) {
    return false
  }

  const isEdge = dx === 0 || dy === 0 || dx === WIDTH - 1 || dy === HEIGHT - 1

  return !isEdge || noise(dx * 5.3 + dy * 9.1) > 0.12
}

function paperTone(dx: number, dy: number): string {
  const edge = Math.min(dx, dy, WIDTH - 1 - dx, HEIGHT - 1 - dy)
  const ring = Math.abs(Math.hypot(dx - STAIN.x, dy - STAIN.y) - STAIN.radius)
  const grain = noise(dx * 1.9 + dy * 7.7) * 0.14
  const wornEdge = Math.max(0, 2 - edge) * 0.08
  let age = 0.16 + grain + wornEdge + (dy / HEIGHT) * 0.12

  if (ring < 1) {
    age += 0.2
  } else if (Math.hypot(dx - STAIN.x, dy - STAIN.y) < STAIN.radius) {
    age += 0.1
  }

  if (dx === FOLD.x || dy === FOLD.y) {
    age += 0.3
  }

  if (dx === FOLD.x + 1 || dy === FOLD.y + 1) {
    age -= 0.14
  }

  return mixColor('#c4bda8', '#5a4c38', Math.max(0, Math.min(1, age)))
}

function drawInk(ctx: Ctx, rows: SpriteRows, left: number, top: number, ink: string): void {
  rows.forEach((row, dy) => {
    for (let dx = 0; dx < row.length; dx++) {
      const x = left + dx
      const y = top + dy

      if (row[dx] === '#' && isPaper(x, y)) {
        fillRect(
          ctx,
          mixColor(ink, paperTone(x, y), noise(x * 3.1 + y * 5.7) * 0.26),
          X + x,
          Y + y,
          1,
          1,
        )
      }
    }
  })
}

function drawCurl(ctx: Ctx): void {
  for (let i = 0; i < CURL; i++) {
    fillRect(ctx, '#4a3c28', X + i, Y + HEIGHT - CURL + i - 1, 1, 1)
    fillRect(ctx, '#cfc8b2', X + i + 1, Y + HEIGHT - CURL + i - 1, 1, 1)

    if (i < CURL - 1) {
      fillRect(ctx, '#9a917c', X + i + 2, Y + HEIGHT - CURL + i - 1, 1, 1)
    }
  }
}

function drawTape(ctx: Ctx): void {
  for (const [dx, dy, color] of [
    [3, -1, 'rgba(150,132,88,.75)'],
    [WIDTH - 7, -1, 'rgba(136,116,74,.75)'],
  ] as const) {
    fillRect(ctx, color, X + dx, Y + dy, 4, 2)
    fillRect(ctx, 'rgba(214,200,156,.35)', X + dx, Y + dy, 4, 1)
  }
}

function drawLampHousing(ctx: Ctx): void {
  const { x, y } = NOTICE_LAMP

  fillRect(ctx, '#20282e', x, 58, 1, y - 58)
  drawPlate(ctx, x - 5, y - 2, 11, 3, '#5c6a75')
}

export function drawNoticeLamp(ctx: Ctx): void {
  const { x, y } = NOTICE_LAMP

  fillRect(ctx, '#ffe2a6', x - 3, y + 1, 7, 2)
  fillRect(ctx, '#c89a5c', x - 2, y + 3, 5, 1)

  const barOffsets = [-3, 0, 3]

  for (const dx of barOffsets) {
    fillRect(ctx, '#2a343c', x + dx, y + 1, 1, 3)
  }

  addGlow(ctx, 'rgba(255,196,110,.4)', x, y + 3, 14, 0.6)
}
