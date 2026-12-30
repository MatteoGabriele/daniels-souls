import { noise } from '#engine/math'
import { fillRect } from '#engine/pixel'
import { SHELF_COUNT } from '../../bookcase'
import { CASE_TOP } from '../../bookcaseFall'
import { BOOKS } from './books'
import { FLOOR, TOP } from './layout'

type Ctx = CanvasRenderingContext2D

export const CASE = { left: 142, width: 30, top: CASE_TOP }
export const FULL = { left: 171, width: 30 }
const LOW = { left: 200, width: 22, top: 146 }

export const PLANT = [
  [22, 2, 4, '#8a5038'],
  [21, 4, 2, '#4a8a54'],
  [23, 5, 2, '#4a8a54'],
  [25, 4, 2, '#4a8a54'],
] as const

export function drawLibrary(ctx: Ctx): void {
  drawCase(ctx, CASE.left, CASE.width, CASE.top, SHELF_COUNT)
  drawCase(ctx, FULL.left, FULL.width, CASE.top, SHELF_COUNT)
  drawCase(ctx, LOW.left, LOW.width, LOW.top, 1)

  for (let shelf = 0; shelf < SHELF_COUNT; shelf++) {
    drawFullRow(ctx, shelf)
  }

  for (let i = 0; i < 8; i++) {
    const isShort = i % 3 === 1
    const height = isShort ? 7 : 8

    drawBook(ctx, LOW.left + 3 + i * 2, FLOOR - 2, height, i + 3)
  }

  drawCatBed(ctx, LOW.left + 2, LOW.top)

  const lampPositions = [CASE.left + 8, FULL.left + 8]

  for (const x of lampPositions) {
    fillRect(ctx, '#20242e', x + 7, TOP, 1, CASE.top - 9 - TOP)
    fillRect(ctx, '#d8dce0', x, CASE.top - 9, 14, 2)
    fillRect(ctx, '#ffe8b8', x + 1, CASE.top - 7, 12, 1)
  }
}

function drawCase(ctx: Ctx, left: number, width: number, top: number, shelves: number): void {
  fillRect(ctx, '#5a4434', left, top, width, FLOOR - top)
  fillRect(ctx, '#8e6e52', left, top, width, 1)
  fillRect(ctx, '#7e6048', left, top, 1, FLOOR - top)
  fillRect(ctx, '#17120f', left + 2, top + 2, width - 4, FLOOR - top - 4)

  for (let shelf = 1; shelf < shelves; shelf++) {
    fillRect(ctx, '#6a503c', left + 1, top + 1 + shelf * 8, width - 2, 1)
  }
}

function drawBook(ctx: Ctx, x: number, floor: number, height: number, tone: number): void {
  fillRect(ctx, BOOKS[tone % BOOKS.length] ?? '#6a4a3c', x, floor - height, 2, height)
  fillRect(ctx, 'rgba(255,255,255,.14)', x, floor - height, 1, height)
}

export const fullBookHeight = (shelf: number, i: number) => 6 - Number(noise(shelf * 21 + i) > 0.6)

function drawFullRow(ctx: Ctx, shelf: number): void {
  const floor = CASE.top + 9 + shelf * 8

  for (let i = 0; i < 13; i++) {
    if (shelf === 1 && i > 8) {
      continue
    }

    drawBook(
      ctx,
      FULL.left + 2 + i * 2,
      floor,
      fullBookHeight(shelf, i),
      Math.floor(i / 3) + shelf * 2,
    )
  }

  if (shelf === 1) {
    for (const [dx, dy, width, color] of PLANT) {
      fillRect(ctx, color, FULL.left + dx, floor - dy, width, 2)
    }
  }
}

function drawCatBed(ctx: Ctx, x: number, floor: number): void {
  fillRect(ctx, '#3c5878', x, floor - 4, 18, 4)
  fillRect(ctx, '#5a7ca0', x, floor - 5, 18, 1)
  fillRect(ctx, '#d8ccb4', x + 3, floor - 4, 12, 1)
}
