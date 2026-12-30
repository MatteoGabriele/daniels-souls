import { materialOf, type Lamp, type Material, type Materials, type ModelView } from './model.ts'
import { hit, measure, type Part, type Vector } from './shapes.ts'
import { shareBetween } from '../math/index.ts'

export interface TracedPixel {
  /** The name of the material. */
  key: string
  part: Part
  /** The light on the surface with its bumps. */
  bumpy: number
  /** The light on the surface without its bumps. */
  plain: number
  rim: number
  depth: number
}

interface Vote extends TracedPixel {
  count: number
}

interface Camera {
  rise: number
  run: number
}

interface Source {
  toLight: Vector
  power: number
  ambient: number
  direct: number
  fill: number
}

const SAMPLES = [0.25, 0.75]
const MIN_HITS = 2
const CAMERA_DISTANCE = 90
const MAX_TRAVEL = 170
const MAX_STEPS = 70
const TOUCH = 0.06
const KEY_LIGHT = unit([-0.55, 0.85, 0.62])
const RIM_LIGHT = unit([0.8, 0.25, -0.35])
const FILL_LIGHT = unit([0.6, 0.75, 0.3])
const SUNLIGHT = { ambient: 1, direct: 0.52, fill: 0, toLight: KEY_LIGHT, power: 1 }

function unit([x, y, z]: Vector): Vector {
  const length = Math.hypot(x, y, z)

  return [x / length, y / length, z / length]
}

const dot = (a: Vector, b: Vector): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

function along(point: Vector, direction: Vector, length: number): Vector {
  return [
    point[0] + direction[0] * length,
    point[1] + direction[1] * length,
    point[2] + direction[2] * length,
  ]
}

/** Traces four rays for each pixel. The material with the most hits wins the pixel. */
export function tracePixels(
  parts: readonly Part[],
  materials: Materials,
  view: ModelView,
): (TracedPixel | null)[] {
  const { width, height, footX, footY, scale, tilt, lamp } = view
  const camera = { rise: Math.sin(tilt), run: Math.cos(tilt) }

  const traced = Array.from({ length: width * height }, (_, index) => {
    const votes = new Map<string, Vote>()
    let hits = 0

    for (const dy of SAMPLES) {
      for (const dx of SAMPLES) {
        const across = ((index % width) + dx - footX) / scale
        const up = (footY - Math.floor(index / width) - dy) / scale
        const sample = traceRay(parts, materials, camera, lamp, across, up)

        if (!sample) {
          continue
        }

        hits++
        addVote(votes, sample)
      }
    }

    return hits < MIN_HITS ? null : winnerOf(votes)
  })

  return traced
}

function addVote(votes: Map<string, Vote>, sample: TracedPixel): void {
  const vote = votes.get(sample.key) ?? {
    ...sample,
    count: 0,
    bumpy: 0,
    plain: 0,
    rim: 0,
    depth: 0,
  }

  vote.count++
  vote.bumpy += sample.bumpy
  vote.plain += sample.plain
  vote.rim += sample.rim
  vote.depth += sample.depth
  votes.set(sample.key, vote)
}

function winnerOf(votes: Map<string, Vote>): TracedPixel | null {
  const [winner] = [...votes.values()].toSorted((a, b) => b.count - a.count)

  if (!winner) {
    return null
  }

  const { key, part, count, bumpy, plain, rim, depth } = winner

  return {
    key,
    part,
    bumpy: bumpy / count,
    plain: plain / count,
    rim: rim / count,
    depth: depth / count,
  }
}

function traceRay(
  parts: readonly Part[],
  materials: Materials,
  { rise, run }: Camera,
  lamp: Lamp | undefined,
  across: number,
  up: number,
): TracedPixel | null {
  const start: Vector = [
    across,
    up * run + CAMERA_DISTANCE * rise,
    CAMERA_DISTANCE * run - up * rise,
  ]

  const pointAt = (travel: number): Vector => [
    start[0],
    start[1] - rise * travel,
    start[2] - run * travel,
  ]

  let travel = 0
  let distance = 1

  for (let step = 0; step < MAX_STEPS && travel < MAX_TRAVEL && distance >= TOUCH; step++) {
    distance = measure(parts, pointAt(travel))

    if (distance >= TOUCH) {
      travel += distance * 0.8
    }
  }

  if (distance >= TOUCH) {
    return null
  }

  const point = pointAt(travel)

  measure(parts, point, true)

  const { material, part, spot } = hit

  if (!material || !part) {
    return null
  }

  const look = materialOf(materials, material)
  const toCamera: Vector = [0, rise, run]
  const bumpyNormal = normalAt(parts, point, true)
  const plainNormal = normalAt(parts, point, false)
  const open = openness(parts, point, bumpyNormal)
  const source = sourceAt(lamp, point)
  const direct = shadowAt(parts, point, bumpyNormal, source.toLight) * source.power
  const dim = duskAt(lamp, point)

  const light = (normal: Vector): number =>
    lightOn(normal, look, open, direct, toCamera, source) * dim

  const facing = Math.max(0, dot(bumpyNormal, toCamera))

  return {
    key: look.swap?.(...spot) ?? material,
    part,
    depth: travel,
    plain: light(plainNormal),
    bumpy: light(bumpyNormal) + (look.grain?.(...spot) ?? 0),
    rim: Math.max(0, dot(bumpyNormal, RIM_LIGHT)) * (1 - facing) ** 1.5 * open * dim,
  }
}

function normalAt(parts: readonly Part[], point: Vector, isBumpy: boolean): Vector {
  const step = 0.35
  const [x, y, z] = point
  const here = measure(parts, point, isBumpy)

  return unit([
    measure(parts, [x + step, y, z], isBumpy) - here,
    measure(parts, [x, y + step, z], isBumpy) - here,
    measure(parts, [x, y, z + step], isBumpy) - here,
  ])
}

/** Returns 1 on an open surface and less in a corner. */
function openness(parts: readonly Part[], point: Vector, normal: Vector): number {
  const reaches = [1.5, 4, 8]
  let blocked = 0

  for (const reach of reaches) {
    const free = measure(parts, along(point, normal, reach))

    blocked += Math.max(0, reach - free) / reach
  }

  return Math.max(0, 1 - blocked * 0.36)
}

function sourceAt(lamp: Lamp | undefined, point: Vector): Source {
  if (!lamp) {
    return SUNLIGHT
  }

  const path: Vector = [lamp.at[0] - point[0], lamp.at[1] - point[1], lamp.at[2] - point[2]]
  const { ambient, direct, fill } = lamp

  return {
    ambient,
    direct,
    fill,
    toLight: unit(path),
    power: Math.max(0, 1 - Math.hypot(...path) / lamp.reach),
  }
}

function duskAt(lamp: Lamp | undefined, [x]: Vector): number {
  if (!lamp?.dusk) {
    return 1
  }

  const { from, to, share } = lamp.dusk

  return 1 - (1 - share) * shareBetween(x, from, to)
}

function shadowAt(parts: readonly Part[], point: Vector, normal: Vector, toLight: Vector): number {
  const start = along(point, normal, 0.5)
  let light = 1

  for (let reach = 1.6; reach < 42 && light > 0;) {
    const distance = measure(parts, along(start, toLight, reach))

    light = Math.min(light, 0.5 + (6 * distance) / reach)
    reach += Math.max(1, distance)
  }

  return Math.max(0, light)
}

function lightOn(
  normal: Vector,
  { gloss = 24, shine = 0.35, glow = 0 }: Material,
  open: number,
  sun: number,
  toCamera: Vector,
  source: Source,
): number {
  const half = unit(along(source.toLight, toCamera, 1))
  const fromSky = 0.2 * open * (0.5 + 0.5 * normal[1])
  const fromCamera = 0.12 * open * Math.max(0, dot(normal, toCamera))
  const ambient = 0.07 + fromSky + fromCamera
  const direct = source.direct * Math.max(0, dot(normal, source.toLight)) * (0.55 + 0.45 * open)
  const fill = source.fill * Math.max(0, dot(normal, FILL_LIGHT)) * open
  const reflection = Math.max(0, dot(normal, half)) ** gloss * shine

  return glow + ambient * source.ambient + fill + (direct + reflection) * sun
}
