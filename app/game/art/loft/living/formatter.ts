import { noise } from '#engine/math'
import { drawText, fillRect } from '#engine/pixel'
import { BIOME_BLUE } from '../biome'

type Ctx = CanvasRenderingContext2D

const LINES = [
  [0, 5, 3],
  [1, 4, 4],
  [2, 5, 2],
  [2, 3, 3],
  [0, 4, 0],
] as const

const SLIPS = [2, 0, 3, 1, 4]
const INKS = ['#7ab6ff', '#e8c07a', '#d8e4f0', '#8ad0b0', '#7ab6ff']

const CHECK_MARK = [
  [0, 5],
  [1, 6],
  [2, 7],
  [3, 6],
  [4, 5],
  [5, 4],
]

const CROSS_MARK = [
  [0, 3],
  [1, 4],
  [2, 5],
  [3, 6],
  [4, 7],
  [4, 3],
  [3, 4],
  [1, 6],
  [0, 7],
]

function drawWarp(ctx: Ctx, x: number, y: number, time: number): void {
  fillRect(ctx, '#050a18', x, y, 18, 10)

  for (let i = 0; i < 22; i++) {
    const angle = noise(i) * Math.PI * 2
    const reach = ((noise(i + 40) + time * 2.4) % 1) ** 2 * 16

    for (let tail = 0; tail < 1 + reach / 4; tail++) {
      const px = 9 + Math.cos(angle) * (reach - tail)
      const py = 5 + Math.sin(angle) * (reach - tail)

      if (px >= 0 && px < 18 && py >= 0 && py < 10) {
        const starColor = tail ? '#4a86d8' : '#e4f0ff'

        fillRect(ctx, starColor, x + Math.floor(px), y + Math.floor(py), 1, 1)
      }
    }
  }

  fillRect(ctx, '#050a18', x + 3, y + 1, 13, 7)
  drawText(ctx, '1MS', x + 4, y + 2, '#7af0b0')
}

export function drawFormatter(ctx: Ctx, x: number, y: number, time: number): void {
  if (time > 4.1) {
    drawWarp(ctx, x, y, time)

    return
  }

  const cleaned = Math.floor((time - 2.6) * 8)

  LINES.forEach(([indent, first, second], row) => {
    const isClean = row <= cleaned
    const lineShift = isClean ? indent : (SLIPS[row] ?? 0)
    const left = x + 1 + lineShift

    fillRect(ctx, INKS[row] ?? BIOME_BLUE, left, y + row * 2, first, 1)

    if (second) {
      fillRect(ctx, '#5a7a92', left + first + 1, y + row * 2, second, 1)
    }

    if (!isClean && row % 2 === 0 && row < 5) {
      fillRect(ctx, '#ff5a5a', left, y + row * 2 + 1, first, 1)
    }
  })

  const isDone = cleaned >= LINES.length

  if (cleaned >= 0 && !isDone) {
    fillRect(ctx, '#bfe0ff', x, y + Math.min(cleaned * 2 + 1, 9), 18, 1)
  }

  const badgeColor = isDone ? '#1c4a38' : '#4a1c24'

  fillRect(ctx, badgeColor, x + 12, y, 6, 10)

  const sign = isDone ? CHECK_MARK : CROSS_MARK
  const signColor = isDone ? '#7af0b0' : '#ff7a7a'

  for (const [dx = 0, dy = 0] of sign) {
    fillRect(ctx, signColor, x + 12 + dx, y + dy, 1, 1)
  }
}
