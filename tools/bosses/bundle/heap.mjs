import { ball, part } from '../shapes.mjs'
import { bag, crate, sheet, wad } from './rubbish.mjs'
import { outward, random, unit } from './space.mjs'

const GOLDEN = 2.39996
const CRATES = ['old', 'old', 'old', 'card', 'card', 'card', 'old', 'js', 'js', 'css', 'json', 'html', 'yellowed', 'beige']
const SHEETS = ['paper', 'yellowed', 'paper', 'types', 'yellowed', 'yellowed']
const WADS = ['paper', 'yellowed', 'paper', 'old']

const pick = (list, share) => list[Math.floor(share * (list.length - 0.01))]
const lengthIn = (point, { center, radii }) => Math.hypot(...point.map((value, axis) => (value - center[axis]) / radii[axis]))

const makeCrate = (seed, basis) => ({
  size: [12 + random(seed, 5) * 11, 9 + random(seed, 6) * 8, 12],
  build: (size, at) => crate(size, at, { basis, kind: pick(CRATES, random(seed, 3)), seed, dents: 2 + Math.floor(random(seed, 7) * 3) }),
})
const makeSheet = (seed, basis) => ({
  size: [13 + random(seed, 5) * 7, 15 + random(seed, 6) * 8, 3], curl: 5, out: 4,
  build: (size, at) => sheet(size, at, { basis, kind: pick(SHEETS, random(seed, 8)), seed, bend: (random(seed, 9) - 0.3) * -5, lean: (random(seed, 11) - 0.4) * -4 }),
})
const makeWad = (seed) => ({ low: 9, build: (_, at) => wad(6.5 + random(seed, 5) * 3, at, pick(WADS, random(seed, 8)), seed) })
const makeBag = (seed) => ({ low: 9, build: (_, at) => bag(8, at, seed, (random(seed, 2) - 0.5) * 1.4) })

function thingFor(seed, basis) {
  const share = random(seed, 4)
  if (share < 0.4) return makeCrate(seed, basis)
  if (share < 0.72) return makeSheet(seed, basis)
  return share < 0.9 ? makeWad(seed) : makeBag(seed)
}

const lowestOf = ({ low, size, curl = 0 }, basis) => low ?? basis.reduce((sum, axis, index) => sum + (Math.abs(axis[1]) * size[index]) / 2, 0) + curl

export const heapCores = (lobes) => lobes.map(({ center, radii }) => part([ball([0, 0, 0], radii.map((value) => value - 6), 'hole')], { at: center, bound: [0, 0, 0, Math.max(...radii)] }))

export function heapThings(lobes, seed, isFree) {
  return lobes.flatMap(({ center, radii, count }, lobe) => Array.from({ length: count }, (_, index) => {
    const y = 1 - (2 * index + 1) / count
    const flat = Math.sqrt(1 - y * y)
    const angle = index * GOLDEN + seed + lobe * 1.7
    const direction = [Math.cos(angle) * flat, y, Math.sin(angle) * flat]
    if (direction[2] < -0.35) return null
    const own = seed * 13 + lobe * 41 + index
    const at = center.map((value, axis) => value + direction[axis] * (radii[axis] + random(own, 1) * 9 - 4.5))
    if (lobes.some((other, place) => place !== lobe && lengthIn(at, other) < 0.86)) return null
    if (direction[2] > -0.1 && !isFree(at)) return null
    const normal = unit(direction.map((value, axis) => (value / radii[axis]) * radii[0] + (random(own, axis + 10) - 0.5) * 1.1))
    const basis = outward(normal, (random(own, 2) - 0.5) * 1.5)
    const { out = 0, ...thing } = thingFor(own, basis)
    const lowest = lowestOf(thing, basis)
    at[1] = Math.max(at[1], lowest + 1.2)
    const spot = at.map((value, axis) => value + normal[axis] * out)
    if (out) spot[1] = Math.max(spot[1], lowest + 3.6)
    return thing.build(thing.size, spot)
  }).filter(Boolean))
}
