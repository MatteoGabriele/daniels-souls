import { ball, part } from '#engine/baker'
import { bag, crate, sheet, wad } from './rubbish.mjs'
import { outward, random } from './space.mjs'
import { unit } from '../../vector.mjs'

const GOLDEN = 2.39996

const CRATES = [
  'old',
  'old',
  'old',
  'card',
  'card',
  'card',
  'old',
  'js',
  'js',
  'css',
  'json',
  'html',
  'yellowed',
  'beige',
]

const SHEETS = ['paper', 'yellowed', 'paper', 'types', 'yellowed', 'yellowed']
const WADS = ['paper', 'yellowed', 'paper', 'old']

const pick = (list, share) => list[Math.floor(share * (list.length - 0.01))]

const lengthIn = (point, { center, radii }) =>
  Math.hypot(...point.map((value, axis) => (value - center[axis]) / radii[axis]))

const makeCrate = (seed, basis) => {
  function build(size, at) {
    return crate(size, at, {
      basis,
      kind: pick(CRATES, random(seed, 3)),
      seed,
      dents: 2 + Math.floor(random(seed, 7) * 3),
    })
  }

  return {
    size: [12 + random(seed, 5) * 11, 9 + random(seed, 6) * 8, 12],
    build,
  }
}

const makeSheet = (seed, basis) => {
  function build(size, at) {
    return sheet(size, at, {
      basis,
      kind: pick(SHEETS, random(seed, 8)),
      seed,
      bend: (random(seed, 9) - 0.3) * -5,
      lean: (random(seed, 11) - 0.4) * -4,
    })
  }

  return {
    size: [13 + random(seed, 5) * 7, 15 + random(seed, 6) * 8, 3],
    curl: 5,
    out: 4,
    build,
  }
}

const makeWad = (seed) => {
  function build(_, at) {
    const radius = 6.5 + random(seed, 5) * 3
    const material = pick(WADS, random(seed, 8))

    return wad(radius, at, material, seed)
  }

  return {
    low: 9,
    build,
  }
}

const makeBag = (seed) => {
  function build(_, at) {
    return bag(8, at, seed, (random(seed, 2) - 0.5) * 1.4)
  }

  return {
    low: 9,
    build,
  }
}

function thingFor(seed, basis) {
  const share = random(seed, 4)

  if (share < 0.4) {
    return makeCrate(seed, basis)
  }

  if (share < 0.72) {
    return makeSheet(seed, basis)
  }

  return share < 0.9 ? makeWad(seed) : makeBag(seed)
}

function lowestOf({ low, size, curl = 0 }, basis) {
  if (low !== undefined) {
    return low
  }

  const heights = basis.map((axis, index) => (Math.abs(axis[1]) * size[index]) / 2)
  const halfHeight = heights.reduce((sum, height) => sum + height, 0)

  return halfHeight + curl
}

export const heapCores = (lobes) => {
  const cores = lobes.map(({ center, radii }) =>
    part(
      [
        ball(
          [0, 0, 0],
          radii.map((value) => value - 6),
          'hole',
        ),
      ],
      { at: center, bound: [0, 0, 0, Math.max(...radii)] },
    ),
  )

  return cores
}

export function heapThings(lobes, seed, isFree) {
  const things = lobes.flatMap(({ center, radii, count }, lobe) => {
    const lobeThings = Array.from({ length: count }, (_, index) => {
      const y = 1 - (2 * index + 1) / count
      const flat = Math.sqrt(1 - y * y)
      const angle = index * GOLDEN + seed + lobe * 1.7
      const direction = [Math.cos(angle) * flat, y, Math.sin(angle) * flat]

      if (direction[2] < -0.35) {
        return null
      }

      const own = seed * 13 + lobe * 41 + index

      const at = center.map(
        (value, axis) => value + direction[axis] * (radii[axis] + random(own, 1) * 9 - 4.5),
      )

      const isInsideOther = lobes.some((other, place) => {
        return place !== lobe && lengthIn(at, other) < 0.86
      })

      if (isInsideOther) {
        return null
      }

      if (direction[2] > -0.1 && !isFree(at)) {
        return null
      }

      const normal = unit(
        direction.map(
          (value, axis) => (value / radii[axis]) * radii[0] + (random(own, axis + 10) - 0.5) * 1.1,
        ),
      )

      const basis = outward(normal, (random(own, 2) - 0.5) * 1.5)
      const { out = 0, ...thing } = thingFor(own, basis)
      const lowest = lowestOf(thing, basis)

      at[1] = Math.max(at[1], lowest + 1.2)

      const spot = at.map((value, axis) => value + normal[axis] * out)

      if (out) {
        spot[1] = Math.max(spot[1], lowest + 3.6)
      }

      return thing.build(thing.size, spot)
    }).filter(Boolean)

    return lobeThings
  })

  return things
}
