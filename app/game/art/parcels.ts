import type { Carton } from './carton/carton'
import { drawCarton, renderCarton } from './carton/render'

type Ctx = CanvasRenderingContext2D

interface Parcel {
  x: number
  bottom: number
  width: number
  height: number
  tilt?: number
  isDeep?: boolean
  wear?: Carton['wear']
  label?: Carton['label']
}

const DEPTH = 8

export function drawParcel(ctx: Ctx, { x, bottom, width, height, tilt = 0, isDeep = false, wear, label }: Parcel, random: () => number): void {
  const carton = { width: Math.round(width), height: Math.round(height), depth: isDeep ? DEPTH : 0, seed: random() * 1000, wear, label }
  const lift = (Math.abs(Math.sin(tilt)) * width) / 2
  drawCarton(ctx, renderCarton(carton, -tilt), Math.round(x) + width / 2 - (Math.sin(tilt) * height) / 2, Math.round(bottom) - lift - (Math.cos(tilt) * height) / 2)
}
