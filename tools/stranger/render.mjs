import { bodyParts } from './body.mjs'
import { clothOf } from './clothes.mjs'
import { HEAD, HEAD_COLORS } from './head.mjs'
import { FRAME, INK, LIGHT, SAMPLES, TONES } from './style.mjs'
import { toBody, toView } from './vector.mjs'
import { dot, unit } from '../vector.mjs'

const { width: WIDTH, height: HEIGHT, footX, footY } = FRAME
const HEAD_AT = { left: footX - 8, top: 2 }
const HEAD_JOINT = [0, 19.5, 0.4]
const NEAR_Z = 17
const FAR_Z = -20
const CAPE_LIFT = 0.6
const EDGE_DEPTH = 1.1
const LEG_DEPTH = 1.4
const TONE_STEPS = { body: [0.05, 0.42, 0.86], cape: [0.12, 0.5, 0.84] }
const SAME_SURFACE = { torso: 'trunk', legs: 'trunk' }

const SIDES = [
  [0, 1],
  [0, -1],
  [1, 0],
  [-1, 0],
]

const surfaceOf = ({ part }) => SAME_SURFACE[part] ?? part

function nearestPart(parts, point) {
  let best = { part: '', distance: Infinity }

  for (const [part, shape] of parts) {
    const distance = shape(point)

    if (distance < best.distance) {
      best = { part, distance }
    }
  }

  return best
}

function castRay({ toLocal }, parts, x, y) {
  const distanceAt = (point) => nearestPart(parts, toBody(point)).distance

  for (let z = NEAR_Z; z > FAR_Z;) {
    const { part, distance } = nearestPart(parts, toBody([x, y, z]))

    if (distance < 0.03) {
      const axes = [0, 1, 2]

      const normal = unit(
        axes.map((axis) => {
          const step = [0, 0, 0]

          step[axis] = 0.12

          return (
            distanceAt([x + step[0], y + step[1], z + step[2]]) -
            distanceAt([x - step[0], y - step[1], z - step[2]])
          )
        }),
      )

      return {
        part,
        cloth: clothOf(part, toLocal(toBody([x, y, z]))),
        z,
        light: dot(normal, LIGHT),
      }
    }

    z -= Math.max(distance * 0.8, 0.04)
  }

  return null
}

export function sampleBody(pose) {
  const parts = Object.entries(bodyParts(pose))
  const columns = WIDTH * SAMPLES

  const samples = Array.from({ length: columns * HEIGHT * SAMPLES }, (_, index) =>
    castRay(
      pose,
      parts,
      ((index % columns) + 0.5) / SAMPLES - footX,
      footY - (Math.floor(index / columns) + 0.5) / SAMPLES,
    ),
  )

  return samples
}

function cellAt(body, cape, column, row) {
  const groups = new Map()
  let count = 0

  for (let j = 0; j < SAMPLES; j++) {
    const rowStart = (row * SAMPLES + j) * WIDTH * SAMPLES

    for (let i = 0; i < SAMPLES; i++) {
      const index = rowStart + column * SAMPLES + i
      const isCape = cape[index] && (!body[index] || cape[index].z + CAPE_LIFT > body[index].z)
      const sample = isCape ? cape[index] : body[index]

      if (!sample) {
        continue
      }

      count++

      const key = `${sample.part} ${sample.cloth}`

      groups.set(key, [...(groups.get(key) ?? []), sample])
    }
  }

  if (count < SAMPLES ** 2 / 2) {
    return null
  }

  const largestFirst = [...groups.values()].sort((a, b) => b.length - a.length)
  const group = largestFirst[0]
  const average = (key) => group.reduce((sum, sample) => sum + sample[key], 0) / group.length

  return { part: group[0].part, cloth: group[0].cloth, z: average('z'), light: average('light') }
}

const neighbours = (grid, row, column) =>
  SIDES.map(([down, right]) => grid[row + down]?.[column + right]).filter(Boolean)

function removeSpecks(grid) {
  const cleanGrid = grid.map((line, row) => {
    const cleanLine = line.map((cell, column) => {
      if (!cell || cell.cloth === 'button') {
        return cell
      }

      const around = neighbours(grid, row, column)

      if (around.length < 2) {
        return null
      }

      const touchesSameCloth = around.some(({ cloth }) => cloth === cell.cloth)

      if (touchesSameCloth) {
        return cell
      }

      return around[0]
    })

    return cleanLine
  })

  return cleanGrid
}

function toneOf(grid, cell, row, column) {
  const isCovered = neighbours(grid, row, column).some(
    (other) => surfaceOf(other) !== surfaceOf(cell) && other.z - cell.z > EDGE_DEPTH,
  )

  const sideSteps = [-1, 1]

  const isBehindLeg =
    cell.part === 'legs' &&
    sideSteps.some((step) => {
      return (
        grid[row][column + step]?.part === 'legs' && grid[row][column + step].z - cell.z > LEG_DEPTH
      )
    })

  if (isCovered || isBehindLeg) {
    return 0
  }

  const toneName = cell.part === 'cape' ? 'cape' : 'body'

  return TONE_STEPS[toneName].filter((step) => cell.light >= step).length
}

function headSpot({ toWorld, headTuck }) {
  const [left, top] = toView(HEAD_JOINT)
  const [x, y] = toView(toWorld(HEAD_JOINT))

  return {
    left: HEAD_AT.left + Math.round(x - left),
    top: HEAD_AT.top - Math.round(y - top) + Math.round(headTuck),
  }
}

function putHead(colors, { left, top }) {
  HEAD.forEach((line, row) => {
    const inks = [...line]

    inks.forEach((ink, column) => {
      if (HEAD_COLORS[ink]) {
        colors[top + row][left + column] = HEAD_COLORS[ink]
      }
    })
  })
}

const outline = (colors) => {
  const outlined = colors.map((line, row) => {
    const outlinedLine = line.map((color, column) => {
      const outlineColor = neighbours(colors, row, column).length ? INK : null

      return color ?? outlineColor
    })

    return outlinedLine
  })

  return outlined
}

export function drawFigure(pose, body, cape) {
  const cells = Array.from({ length: HEIGHT }, (_, row) =>
    Array.from({ length: WIDTH }, (_, column) => cellAt(body, cape, column, row)),
  )

  const grid = removeSpecks(cells)

  const colors = grid.map((line, row) =>
    line.map((cell, column) => cell && TONES[cell.cloth][toneOf(grid, cell, row, column)]),
  )

  putHead(colors, headSpot(pose))

  return outline(colors)
}
