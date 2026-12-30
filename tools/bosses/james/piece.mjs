import { noise, part } from '#engine/baker'
import { BODY } from './skeleton.mjs'
import { add, scale, subtract } from '../../vector.mjs'

export const mirror = ([x, y, z], side) => [x * side, y, z]

export function boundOf(shapes) {
  const boxes = shapes.map((s) => {
    if (s.radii) {
      return [s.center, Math.max(...s.radii)]
    }

    if (s.half) {
      return [s.center, Math.hypot(...s.half)]
    }

    return [
      add(s.from, scale(s.span, 0.5)),
      Math.hypot(...s.span) / 2 + Math.max(s.fromRadius, s.toRadius),
    ]
  })

  const axes = [0, 1, 2]

  const low = axes.map((axis) => {
    const starts = boxes.map(([middle, reach]) => middle[axis] - reach)

    return Math.min(...starts)
  })

  const high = axes.map((axis) => {
    const ends = boxes.map(([middle, reach]) => middle[axis] + reach)

    return Math.max(...ends)
  })

  const center = scale(add(low, high), 0.5)

  const reaches = boxes.map(([middle, reach]) => {
    const distance = Math.hypot(...subtract(middle, center))

    return distance + reach
  })

  return [...center, Math.max(...reaches) + 1]
}

export const piece = (shapes, options = {}) =>
  part(shapes, { basis: BODY, bound: boundOf(shapes), ...options })

export const clothFolds = (size, depth) => {
  function foldAt(x, y, z) {
    const roughness = noise(x * 0.11, y * 0.08, z * 0.11) * 7
    const wave = Math.sin(y * size + roughness)

    return -Math.abs(wave) * depth
  }

  return foldAt
}
