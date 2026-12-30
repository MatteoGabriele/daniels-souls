const HEIGHT = 250

const bone = (share) => share * HEIGHT

export const BONES = {
  upperArm: bone(0.186),
  forearm: bone(0.146),
  hand: bone(0.1),
  thigh: bone(0.24),
  shin: bone(0.235),
}

export const FACING = 0.62

export const add = (a, b) => a.map((v, i) => v + b[i])
export const scale = (a, s) => a.map((v) => v * s)
export const sub = (a, b) => a.map((v, i) => v - b[i])
export const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t)
export const dot = (a, b) => a.reduce((sum, v, i) => sum + v * b[i], 0)
export const unit = (a) => scale(a, 1 / (Math.hypot(...a) || 1))

export const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]

export function basisOf(facing) {
  const c = Math.cos(facing)
  const s = Math.sin(facing)

  return [
    [s, 0, c],
    [0, 1, 0],
    [-c, 0, s],
  ]
}

export const BODY = basisOf(FACING)

export const toWorld = (basis, [x, y, z]) => {
  const axes = [0, 1, 2]

  return axes.map((i) => basis[0][i] * x + basis[1][i] * y + basis[2][i] * z)
}

export function limitBend(from, to, limit) {
  const angle = Math.acos(Math.max(-1, Math.min(1, dot(from, to))))

  if (angle <= limit) {
    return to
  }

  const share = limit / angle
  const weight = (part) => Math.sin(part * angle) / Math.sin(angle)

  const fromPart = scale(from, weight(1 - share))
  const toPart = scale(to, weight(share))

  return unit(add(fromPart, toPart))
}

export function middleJoint(from, to, first, second, pole) {
  const span = sub(to, from)
  const reach = Math.min(Math.hypot(...span), first + second - 0.5)
  const axis = unit(span)
  const squares = first ** 2 - second ** 2 + reach ** 2
  const near = squares / (2 * reach)
  const away = Math.sqrt(Math.max(0, first ** 2 - near ** 2))
  const side = unit(sub(pole, scale(axis, dot(pole, axis))))

  return {
    joint: add(add(from, scale(axis, near)), scale(side, away)),
    end: add(from, scale(axis, reach)),
  }
}
