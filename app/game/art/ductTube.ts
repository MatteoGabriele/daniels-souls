import type { View } from '#engine/camera'
import { fillEllipse, fillRect } from '#engine/pixel'
import { MAX_VIEW_WIDTH, TILE, VIEW_HEIGHT, WORLD_HEIGHT } from '../constants'
import type { DUCT, Point } from '../level'
import { createCanvas } from './backdrop'
import { DUCT_HEIGHT, DUCT_LIP, drawDuctShell } from './ductShell'
import { viewport } from '../viewport'

type Ctx = CanvasRenderingContext2D

export interface Tube {
  left: number
  right: number
  top: number
  floor: number
}

const SOLID = '#08090c'
const BLACK = '#020306'
const MOUTH = 6
const LIGHT = { x: 74, y: 46 }

let darkness: HTMLCanvasElement | undefined

export const tubeOf = ({ left, exit, floorRow }: typeof DUCT): Tube => ({
  left: (left + 1) * TILE,
  right: exit * TILE,
  top: floorRow * TILE - DUCT_HEIGHT,
  floor: floorRow * TILE,
})

export function drawTube(ctx: Ctx, duct: typeof DUCT): void {
  const { left, right, top } = tubeOf(duct)

  fillRect(ctx, SOLID, duct.left * TILE, 0, (duct.right - duct.left + 1) * TILE, WORLD_HEIGHT)
  drawDuctShell(ctx, left, top, right - left)
}

export function drawTubeDark(
  ctx: Ctx,
  { left, right, top, floor }: Tube,
  player: Point,
  view: View,
): void {
  const bottom = floor + DUCT_LIP

  darkness ??= bakeDarkness()

  ctx.drawImage(
    darkness,
    Math.round(player.x) - MAX_VIEW_WIDTH,
    Math.round(player.y) - 6 - VIEW_HEIGHT,
  )

  fillRect(ctx, BLACK, view.x, view.y, viewport.width, top - view.y)
  fillRect(ctx, BLACK, view.x, bottom, viewport.width, WORLD_HEIGHT - bottom)
  fillRect(ctx, BLACK, view.x, top, left - MOUTH - view.x, bottom - top)
  fillRect(ctx, BLACK, right + MOUTH, top, view.x + viewport.width - right - MOUTH, bottom - top)
}

function bakeDarkness(): HTMLCanvasElement {
  const [canvas, ctx] = createCanvas(MAX_VIEW_WIDTH * 2, VIEW_HEIGHT * 2)

  fillRect(ctx, 'rgba(2,3,6,.96)', 0, 0, canvas.width, canvas.height)
  ctx.globalCompositeOperation = 'destination-out'

  for (let step = 0; step < 6; step++) {
    fillEllipse(
      ctx,
      MAX_VIEW_WIDTH,
      VIEW_HEIGHT,
      LIGHT.x - step * 11,
      LIGHT.y - step * 7,
      'rgba(0,0,0,.24)',
    )
  }

  return canvas
}
