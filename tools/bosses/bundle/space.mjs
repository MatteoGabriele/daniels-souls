import { noise } from '#engine/baker'

export const PIXEL = 1.25

export const snap = (value) => Math.round(value / PIXEL) * PIXEL

export const random = (a, b = 0) => noise(Math.round(a * 10), Math.round(b * 10), 3)

export const unit = (vector) => {
  const length = Math.hypot(...vector)

  return vector.map((value) => value / length)
}

const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

export function outward(normal, turn) {
  const helper = Math.abs(normal[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0]
  const x = unit(cross(helper, normal))
  const y = cross(normal, x)
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)

  return [
    x.map((value, axis) => value * cos + y[axis] * sin),
    y.map((value, axis) => value * cos - x[axis] * sin),
    normal,
  ]
}

export function place([x, y, z], at, { yaw = 0, turn = 0 }) {
  const across = x * Math.cos(yaw) + z * Math.sin(yaw)
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)

  return [
    at[0] + across * cos - y * sin,
    at[1] + across * sin + y * cos,
    at[2] - x * Math.sin(yaw) + z * Math.cos(yaw),
  ]
}

export function spin(piece, pivot, angle, shift) {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const x = piece.at[0] - pivot[0]
  const y = piece.at[1] - pivot[1]

  const at = [
    pivot[0] + x * cos - y * sin + shift[0],
    pivot[1] + x * sin + y * cos + shift[1],
    piece.at[2],
  ]

  if (piece.basis) {
    const basis = piece.basis.map(([u, v, w]) => {
      const turnedU = u * cos - v * sin
      const turnedV = u * sin + v * cos

      return [turnedU, turnedV, w]
    })

    return { ...piece, at, basis }
  }

  return {
    ...piece,
    at,
    cos: piece.cos * cos - piece.sin * sin,
    sin: piece.sin * cos + piece.cos * sin,
  }
}

export const mirror = (piece) => ({
  ...piece,
  at: [-piece.at[0], piece.at[1], piece.at[2]],
  flip: -piece.flip,
  basis: piece.basis?.map(([u, v, w]) => [-u, v, w]),
})

export const middleOf = ({ bound, basis, at }) => {
  const middle = at.map((value, axis) => {
    const offset = basis ? 0 : bound[axis]

    return value + offset
  })

  return middle
}
