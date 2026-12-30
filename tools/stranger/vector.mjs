import { SCALE, YAW } from './style.mjs'

const SIN = Math.sin(YAW)
const COS = Math.cos(YAW)

export const turn = ([side, up, front]) => [side * COS - front * SIN, up, side * SIN + front * COS]
export const toView = (point) => turn(point).map((value) => value * SCALE)

export const toBody = ([x, y, z]) => [
  (x * COS + z * SIN) / SCALE,
  y / SCALE,
  (z * COS - x * SIN) / SCALE,
]
