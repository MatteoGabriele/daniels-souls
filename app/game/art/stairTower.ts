import { fillRect } from '../pixel'

type Ctx = CanvasRenderingContext2D

export interface Masonry {
  fill: string
  light: string
  dark: string
  joint: string
}

export interface Tower {
  left: number
  right: number
  top: number
  bottom: number
}

const COURSE = 10
const BLOCK = 18
const PLINTH = 4
const CORNICE = 3

export function drawStairTower(ctx: Ctx, { left, right, top, bottom }: Tower, stone: Masonry): void {
  const width = right - left
  fillRect(ctx, stone.fill, left, top, width, bottom - top)
  for (let y = top + COURSE, course = 0; y < bottom; y += COURSE, course++) {
    fillRect(ctx, stone.joint, left, y, width, 1)
    for (let x = left + 6 + (course % 2) * (BLOCK / 2); x < right; x += BLOCK) fillRect(ctx, stone.joint, x, y, 1, Math.min(COURSE, bottom - y))
  }
  fillRect(ctx, stone.light, left, top, 2, bottom - top)
  fillRect(ctx, stone.dark, right - 3, top, 3, bottom - top)
  fillRect(ctx, stone.dark, left, top, width, CORNICE)
  fillRect(ctx, stone.dark, left, bottom - PLINTH, width, PLINTH)
  fillRect(ctx, stone.light, left, bottom - PLINTH, width, 1)
}
