import { noise, part } from '../shapes.mjs'
import { add, BODY, scale, sub } from './skeleton.mjs'

export const mirror = ([x, y, z], side) => [x * side, y, z]

export function boundOf(shapes) {
  const boxes = shapes.map((s) => {
    if (s.radii) return [s.center, Math.max(...s.radii)]
    if (s.half) return [s.center, Math.hypot(...s.half)]
    return [add(s.from, scale(s.span, 0.5)), Math.hypot(...s.span) / 2 + Math.max(s.fromRadius, s.toRadius)]
  })
  const low = [0, 1, 2].map((i) => Math.min(...boxes.map(([c, r]) => c[i] - r)))
  const high = [0, 1, 2].map((i) => Math.max(...boxes.map(([c, r]) => c[i] + r)))
  const center = scale(add(low, high), 0.5)
  return [...center, Math.max(...boxes.map(([c, r]) => Math.hypot(...sub(c, center)) + r)) + 1]
}

export const piece = (shapes, options = {}) => part(shapes, { basis: BODY, bound: boundOf(shapes), ...options })

export const clothFolds = (size, depth) => (x, y, z) => -Math.abs(Math.sin(y * size + noise(x * 0.11, y * 0.08, z * 0.11) * 7)) * depth
