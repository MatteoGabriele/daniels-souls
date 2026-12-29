import { noise } from '../shapes.mjs'

export const PIXEL = 1.25

export const snap = (value) => Math.round(value / PIXEL) * PIXEL

export const random = (a, b = 0) => noise(Math.round(a * 10), Math.round(b * 10), 3)

export const unit = (vector) => {
  const length = Math.hypot(...vector)
  return vector.map((value) => value / length)
}

const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]

export function outward(normal, turn) {
  const x = unit(cross(Math.abs(normal[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0], normal))
  const y = cross(normal, x)
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  return [x.map((value, axis) => value * cos + y[axis] * sin), y.map((value, axis) => value * cos - x[axis] * sin), normal]
}

export function place([x, y, z], at, { yaw = 0, turn = 0 }) {
  const across = x * Math.cos(yaw) + z * Math.sin(yaw)
  const [cos, sin] = [Math.cos(turn), Math.sin(turn)]
  return [at[0] + across * cos - y * sin, at[1] + across * sin + y * cos, at[2] - x * Math.sin(yaw) + z * Math.cos(yaw)]
}

export function spin(piece, pivot, angle, shift) {
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)]
  const [x, y] = [piece.at[0] - pivot[0], piece.at[1] - pivot[1]]
  const at = [pivot[0] + x * cos - y * sin + shift[0], pivot[1] + x * sin + y * cos + shift[1], piece.at[2]]
  if (piece.basis) return { ...piece, at, basis: piece.basis.map(([u, v, w]) => [u * cos - v * sin, u * sin + v * cos, w]) }
  return { ...piece, at, cos: piece.cos * cos - piece.sin * sin, sin: piece.sin * cos + piece.cos * sin }
}

export const mirror = (piece) => ({ ...piece, at: [-piece.at[0], piece.at[1], piece.at[2]], flip: -piece.flip, basis: piece.basis?.map(([u, v, w]) => [-u, v, w]) })

export const middleOf = ({ bound, basis, at }) => at.map((value, axis) => value + (basis ? 0 : bound[axis]))
