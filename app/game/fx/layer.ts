import type { View } from '../camera'
import { VIEW_HEIGHT, VIEW_WIDTH } from '../constants'
import { context2d } from '../pixel'

export const FX_SCALE = 4

export interface FxLayer {
  ctx: CanvasRenderingContext2D
  dirty: boolean
}

export function createFxLayer(canvas: HTMLCanvasElement): FxLayer {
  canvas.width = VIEW_WIDTH * FX_SCALE
  canvas.height = VIEW_HEIGHT * FX_SCALE
  return { ctx: context2d(canvas), dirty: false }
}

export function resizeFx({ ctx }: FxLayer, height: number): void {
  ctx.canvas.height = height * FX_SCALE
}

export function beginFx(layer: FxLayer, view: View): void {
  const ctx = layer.ctx
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  if (layer.dirty) ctx.clearRect(0, 0, VIEW_WIDTH * FX_SCALE, VIEW_HEIGHT * FX_SCALE)
  ctx.setTransform(FX_SCALE, 0, 0, FX_SCALE, -view.x * FX_SCALE, -view.y * FX_SCALE)
  ctx.globalCompositeOperation = 'lighter'
  ctx.lineCap = 'round'
  ctx.lineJoin = 'round'
}
