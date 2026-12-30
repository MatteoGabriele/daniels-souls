import { SCALE, YAW } from './style.mjs'

const SIN = Math.sin(YAW)
const COS = Math.cos(YAW)

export const clamp = (value, low, high) => Math.max(low, Math.min(high, value))

export const mix = (from, to, amount) =>
  from.map((value, axis) => value + (to[axis] - value) * amount)

export const minus = (a, b) => a.map((value, axis) => value - b[axis])
export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

export function unit(vector) {
  const length = Math.hypot(...vector) || 1

  return vector.map((value) => value / length)
}

export const turn = ([side, up, front]) => [side * COS - front * SIN, up, side * SIN + front * COS]
export const toView = (point) => turn(point).map((value) => value * SCALE)

export const toBody = ([x, y, z]) => [
  (x * COS + z * SIN) / SCALE,
  y / SCALE,
  (z * COS - x * SIN) / SCALE,
]
