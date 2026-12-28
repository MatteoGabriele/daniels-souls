import { hit, measure } from './shapes.mjs'

const SAMPLES = [0.25, 0.75]
const unit = (vector) => {
  const length = Math.hypot(...vector)
  return vector.map((value) => value / length)
}
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const KEY_LIGHT = unit([-0.55, 0.85, 0.62])
const RIM_LIGHT = unit([0.8, 0.25, -0.35])
const FILL_LIGHT = unit([0.6, 0.75, 0.3])
const SUNLIGHT = { ambient: 1, direct: 0.52, fill: 0 }

export function tracePixels(parts, materials, { width, height, footX, footY, scale, tilt, lamp }) {
  const camera = { rise: Math.sin(tilt), run: Math.cos(tilt) }
  return Array.from({ length: width * height }, (_, index) => {
    const votes = new Map()
    let hits = 0
    for (const dy of SAMPLES) {
      for (const dx of SAMPLES) {
        const sample = traceRay(parts, materials, camera, lamp, ((index % width) + dx - footX) / scale, (footY - Math.floor(index / width) - dy) / scale)
        if (!sample) continue
        hits++
        const vote = votes.get(sample.key) ?? { key: sample.key, count: 0, bumpy: 0, plain: 0, rim: 0, depth: 0, part: sample.part }
        vote.count++
        for (const field of ['bumpy', 'plain', 'rim', 'depth']) vote[field] += sample[field]
        votes.set(sample.key, vote)
      }
    }
    if (hits < 2) return null
    const [{ key, count, bumpy, plain, rim, depth, part }] = [...votes.values()].sort((a, b) => b.count - a.count)
    return { key, part, bumpy: bumpy / count, plain: plain / count, rim: rim / count, depth: depth / count }
  })
}

function traceRay(parts, materials, { rise, run }, lamp, across, up) {
  const start = [across, up * run + 90 * rise, 90 * run - up * rise]
  let travel = 0
  let distance = 1
  for (let step = 0; step < 70 && travel < 170 && distance >= 0.06; step++) {
    distance = measure(parts, start[0], start[1] - rise * travel, start[2] - run * travel)
    if (distance >= 0.06) travel += distance * 0.8
  }
  if (distance >= 0.06) return null
  const point = [start[0], start[1] - rise * travel, start[2] - run * travel]
  measure(parts, ...point, true)
  const { material, part, spot } = hit
  if (!material) return null
  const look = materials[material]
  const bumpyNormal = normalAt(parts, point, true)
  const plainNormal = normalAt(parts, point, false)
  const open = openness(parts, point, bumpyNormal)
  const source = sourceAt(lamp, point)
  const sun = shadowAt(parts, point, bumpyNormal, source.toLight) * source.power
  const dim = duskAt(lamp, point)
  const light = (normal) => lightOn(normal, look, open, sun, [0, rise, run], source) * dim
  const facing = Math.max(0, dot(bumpyNormal, [0, rise, run]))
  return {
    key: look.swap?.(...spot) ?? material, part, depth: travel, plain: light(plainNormal),
    bumpy: light(bumpyNormal) + (look.grain?.(...spot) ?? 0),
    rim: Math.max(0, dot(bumpyNormal, RIM_LIGHT)) * (1 - facing) ** 1.5 * open * dim,
  }
}

function normalAt(parts, [x, y, z], isBumpy) {
  const step = 0.35
  const here = measure(parts, x, y, z, isBumpy)
  return unit([measure(parts, x + step, y, z, isBumpy) - here, measure(parts, x, y + step, z, isBumpy) - here, measure(parts, x, y, z + step, isBumpy) - here])
}

const along = (point, direction, length) => point.map((value, axis) => value + direction[axis] * length)

function openness(parts, point, normal) {
  const blocked = [1.5, 4, 8].reduce((sum, reach) => sum + Math.max(0, reach - measure(parts, ...along(point, normal, reach))) / reach, 0)
  return Math.max(0, 1 - blocked * 0.36)
}

function sourceAt(lamp, point) {
  if (!lamp) return { ...SUNLIGHT, toLight: KEY_LIGHT, power: 1 }
  const path = lamp.at.map((value, axis) => value - point[axis])
  return { ...lamp, toLight: unit(path), power: Math.max(0, 1 - Math.hypot(...path) / lamp.reach) }
}

function duskAt(lamp, [x]) {
  if (!lamp?.dusk) return 1
  const { from, to, share } = lamp.dusk
  return 1 - (1 - share) * Math.max(0, Math.min(1, (x - from) / (to - from)))
}

function shadowAt(parts, point, normal, toLight) {
  const start = along(point, normal, 0.5)
  let light = 1
  for (let reach = 1.6; reach < 42 && light > 0;) {
    const distance = measure(parts, ...along(start, toLight, reach))
    light = Math.min(light, 0.5 + (6 * distance) / reach)
    reach += Math.max(1, distance)
  }
  return Math.max(0, light)
}

function lightOn(normal, { gloss = 24, shine = 0.35, glow = 0 }, open, sun, camera, source) {
  const half = unit(along(source.toLight, camera, 1))
  const ambient = 0.07 + 0.2 * open * (0.5 + 0.5 * normal[1]) + 0.12 * open * Math.max(0, dot(normal, camera))
  const direct = source.direct * Math.max(0, dot(normal, source.toLight)) * (0.55 + 0.45 * open)
  const fill = source.fill * Math.max(0, dot(normal, FILL_LIGHT)) * open
  return glow + ambient * source.ambient + fill + (direct + Math.max(0, dot(normal, half)) ** gloss * shine) * sun
}
