import type { View } from '../camera'
import { VIEW_HEIGHT } from '../constants'
import { context2d } from '../pixel'
import { viewport } from '../viewport'

export const FX_SCALE = 4

export interface FxLayer {
  ctx: CanvasRenderingContext2D
  dirty: boolean
}

export function createFxLayer(canvas: HTMLCanvasElement): FxLayer {
  const layer = { ctx: context2d(canvas), dirty: false }
  resizeFx(layer)
  return layer
}

export function resizeFx({ ctx }: FxLayer): void {
  ctx.canvas.width = viewport.width * FX_SCALE
  ctx.canvas.height = VIEW_HEIGHT * FX_SCALE
}

export function beginFx(layer: FxLayer, view: View): void {
  const ctx = layer.ctx
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (layer.dirty) ctx.clearRect(0, 0, viewport.width * FX_SCALE, VIEW_HEIGHT * FX_SCALE)
  ctx.setTransform(FX_SCALE, 0, 0, FX_SCALE, -view.x * FX_SCALE, -view.y * FX_SCALE)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}
