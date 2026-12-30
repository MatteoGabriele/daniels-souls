import { clothNormal, GRID } from './cloth.mjs'
import { FRAME, LIGHT, SAMPLES } from './style.mjs'
import { toView, turn } from './vector.mjs'
import { dot, unit } from '../vector.mjs'

const WIDTH = FRAME.width * SAMPLES
const HEIGHT = FRAME.height * SAMPLES
const AMBIENT = 0.22
const TORN_EDGE = [0, 2, 1, 0, 3, 1, 0, 2, 4, 1, 0, 2, 0, 3, 1, 0]

function shine(normal) {
  const facing = normal[2] < 0 ? normal.map((value) => -value) : normal

  return dot(unit([facing[0] * 1.5, facing[1], facing[2]]), LIGHT) + AMBIENT
}

export function drapeCape(points) {
  const samples = new Array(WIDTH * HEIGHT).fill(null)
  const turned = points.map(turn)

  const corners = points.map((point, index) => {
    const [x, y, z] = toView(point)

    return {
      x: (FRAME.footX + x) * SAMPLES,
      y: (FRAME.footY - y) * SAMPLES,
      z,
      normal: clothNormal(turned, index),
    }
  })

  for (let row = 0; row < GRID.rows - 1; row++) {
    for (let column = 0; column < GRID.columns - 1; column++) {
      if (row >= GRID.rows - 1 - TORN_EDGE[column]) {
        continue
      }

      const index = row * GRID.columns + column

      fillTriangle(samples, corners[index], corners[index + 1], corners[index + GRID.columns])

      fillTriangle(
        samples,
        corners[index + 1],
        corners[index + GRID.columns + 1],
        corners[index + GRID.columns],
      )
    }
  }

  return samples
}

/** Returns the double area of the triangle that the edge from a to b makes with a point. */
function edgeArea(a, b, x, y) {
  const across = (b.x - a.x) * (y - a.y)
  const down = (b.y - a.y) * (x - a.x)

  return across - down
}

function fillTriangle(samples, a, b, c) {
  const area = edgeArea(a, b, c.x, c.y)

  if (Math.abs(area) < 1e-6) {
    return
  }

  const top = Math.max(0, Math.floor(Math.min(a.y, b.y, c.y)))
  const bottom = Math.min(HEIGHT - 1, Math.ceil(Math.max(a.y, b.y, c.y)))
  const left = Math.max(0, Math.floor(Math.min(a.x, b.x, c.x)))
  const right = Math.min(WIDTH - 1, Math.ceil(Math.max(a.x, b.x, c.x)))

  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const px = x + 0.5
      const py = y + 0.5
      const u = edgeArea(b, c, px, py) / area
      const v = edgeArea(c, a, px, py) / area
      const w = 1 - u - v

      if (Math.min(u, v, w) < -0.001) {
        continue
      }

      const z = u * a.z + v * b.z + w * c.z
      const known = samples[y * WIDTH + x]

      if (known && known.z > z) {
        continue
      }

      const normal = a.normal.map(
        (value, axis) => u * value + v * b.normal[axis] + w * c.normal[axis],
      )

      samples[y * WIDTH + x] = {
        part: 'cape',
        cloth: normal[2] > 0 ? 'cape' : 'lining',
        z,
        light: shine(normal),
      }
    }
  }
}
