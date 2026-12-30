import { limb, part } from '#engine/baker'

const spline = (a, b, c, d, t) => {
  const slope = c - a
  const bend = 2 * a - 5 * b + 4 * c - d
  const twist = 3 * b - a - 3 * c + d
  const bent = 2 * b + slope * t + bend * t ** 2

  return 0.5 * (bent + twist * t ** 3)
}

function curve(points, steps) {
  const all = [points[0], ...points, points.at(-1)]

  const line = Array.from({ length: steps + 1 }, (_, step) => {
    const spot = (step / steps) * (points.length - 1)
    const from = Math.min(points.length - 2, Math.floor(spot))

    const axes = [0, 1, 2]

    const nearPoints = all.slice(from, from + 4)

    const spotOnLine = axes.map((axis) => {
      const values = nearPoints.map((point) => point[axis])

      return spline(...values, spot - from)
    })

    return spotOnLine
  })

  return line
}

function boundOf(points, room) {
  const axes = [0, 1, 2]
  const valuesOn = (axis) => points.map((point) => point[axis])
  const low = axes.map((axis) => Math.min(...valuesOn(axis)))
  const high = axes.map((axis) => Math.max(...valuesOn(axis)))

  return [
    ...low.map((value, axis) => (value + high[axis]) / 2),
    Math.hypot(...high.map((value, axis) => value - low[axis])) / 2 + room,
  ]
}

export function cable(
  points,
  { radius = 2, material = 'cable', steps = points.length * 4, extra = [] } = {},
) {
  const line = curve(points, steps)

  return part(
    [
      ...line.slice(1).map((to, index) => limb(line[index], to, radius, radius, material)),
      ...extra,
    ],
    { bound: boundOf(line, radius + 5) },
  )
}

const COIL = 4.4

export function spring(from, to, turns) {
  const points = Array.from({ length: turns * 4 + 1 }, (_, index) => {
    const share = index / (turns * 4)
    const angle = (index * Math.PI) / 2
    const [x, y, z] = from.map((value, axis) => value + (to[axis] - value) * share)

    return [x, y + Math.sin(angle) * COIL, z + Math.cos(angle) * COIL]
  })

  return cable(points, { radius: 1.3, material: 'steel', steps: turns * 12 })
}
