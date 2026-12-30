import type { Point } from '../math/index.ts'
import { context2d } from './canvas.ts'
import type { Viewport } from './viewport.ts'

/** A canvas over the game with smaller pixels, for light effects only. */
export interface FineLayer {
  ctx: CanvasRenderingContext2D
  viewport: Viewport
  /** The number of fine pixels in one game pixel. */
  scale: number
  /** True when the last frame drew on the layer. */
  dirty: boolean
}

export function createFineLayer(
  canvas: HTMLCanvasElement,
  viewport: Viewport,
  scale = 4,
): FineLayer {
  const layer = { ctx: context2d(canvas), viewport, scale, dirty: false }

  resizeFineLayer(layer)

  return layer
}

export function resizeFineLayer({ ctx, viewport, scale }: FineLayer): void {
  ctx.canvas.width = viewport.width * scale
  ctx.canvas.height = viewport.height * scale
}

/** Clears the last frame and moves the layer to the view. */
export function beginFineLayer({ ctx, viewport, scale, dirty }: FineLayer, view: Point): void {
  ctx.setTransform(1, 0, 0, 1, 0, 0)

  if (dirty) {
    ctx.clearRect(0, 0, viewport.width * scale, viewport.height * scale)
  }

  ctx.setTransform(scale, 0, 0, scale, -view.x * scale, -view.y * scale)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}
