import { fillRect } from '#engine/pixel'
import type { Box } from './backlight'

type Ctx = CanvasRenderingContext2D

export interface Book {
  x: number
  tone: number
  height: number
  width: number
  level?: number
}

export const BOOKS = ['#6a4a3c', '#3c5878', '#5a6a50', '#8a6a40', '#54465e', '#7a3e34', '#48606a']
const LABEL = '#c8b48a'
const FLAT_LENGTH = 8

const stand = (x: number, width: number, height: number, tone: number): Book => ({
  x,
  width,
  height,
  tone,
})

const pile = (x: number, ...tones: number[]): Book[] =>
  tones.map((tone, level) => ({ x, width: FLAT_LENGTH, height: 2, tone, level }))

export const SHELVES: Book[][] = [
  [
    stand(0, 4, 6, 0),
    stand(4, 3, 5, 1),
    stand(8, 4, 6, 5),
    stand(12, 3, 6, 3),
    stand(15, 3, 5, 6),
    ...pile(18, 1, 5),
  ],
  [
    ...pile(0, 2, 5, 1),
    stand(8, 3, 6, 3),
    stand(12, 4, 5, 4),
    stand(16, 3, 6, 6),
    stand(19, 3, 5, 0),
    stand(22, 4, 6, 5),
  ],
  [
    stand(0, 3, 5, 4),
    stand(3, 4, 6, 1),
    ...pile(8, 2, 3),
    stand(16, 3, 6, 5),
    stand(19, 4, 5, 6),
    stand(23, 3, 6, 0),
  ],
  [
    stand(0, 4, 6, 3),
    stand(5, 3, 5, 6),
    stand(8, 3, 6, 2),
    stand(11, 4, 6, 5),
    ...pile(15, 6, 0, 3),
    stand(23, 3, 5, 1),
  ],
]

export function drawShelfBook(ctx: Ctx, book: Book, { x, y, width, height }: Box): void {
  fillRect(ctx, BOOKS[book.tone] ?? LABEL, x, y, width, height)

  if (book.level !== undefined) {
    fillRect(ctx, 'rgba(255,236,200,.28)', x, y, width, 1)

    return
  }

  fillRect(ctx, LABEL, x, y + 1, width, 1)
  fillRect(ctx, 'rgba(255,236,200,.18)', x, y, 1, height)
  fillRect(ctx, 'rgba(10,6,8,.4)', x + width - 1, y, 1, height)
}
