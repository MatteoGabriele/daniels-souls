export const add = (a, b) => a.map((value, axis) => value + b[axis])
export const subtract = (a, b) => a.map((value, axis) => value - b[axis])
export const scale = (vector, size) => vector.map((value) => value * size)

export const mix = (from, to, share) =>
  from.map((value, axis) => value + (to[axis] - value) * share)

export const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

/** Returns the same direction with a length of 1. */
export function unit(vector) {
  const length = Math.hypot(...vector) || 1

  return vector.map((value) => value / length)
}
