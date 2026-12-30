import { drawStreaks, layCourses } from '#engine/materials'
import { fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

export interface Masonry {
  fill: string
  light: string
  dark: string
}

export interface Tower {
  left: number
  right: number
  top: number
  bottom: number
}

const COURSE = { width: 18, height: 10, shift: 9, joint: 0.8 }
const PLINTH = 4
const CORNICE = 3

export function drawStairTower(
  ctx: Ctx,
  { left, right, top, bottom }: Tower,
  stone: Masonry,
): void {
  const width = right - left

  layCourses(
    ctx,
    { left, top, width, height: bottom - top },
    { ...COURSE, color: stone.fill, seed: left },
  )

  drawStreaks(
    ctx,
    { left, top: top + CORNICE, width, height: bottom - top - CORNICE - PLINTH },
    Math.round(width / 9),
    left,
  )

  fillRect(ctx, stone.light, left, top, 2, bottom - top)
  fillRect(ctx, stone.dark, right - 3, top, 3, bottom - top)
  fillRect(ctx, stone.dark, left, top, width, CORNICE)
  fillRect(ctx, stone.dark, left, bottom - PLINTH, width, PLINTH)
  fillRect(ctx, stone.light, left, bottom - PLINTH, width, 1)
}
