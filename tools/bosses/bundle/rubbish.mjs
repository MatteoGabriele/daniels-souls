import { ball, limb, noise, part } from '../shapes.mjs'
import { BUNDLE_MATERIALS, RAMPS } from './colors.mjs'
import { printer } from './printer.mjs'
import { PIXEL, random, unit } from './space.mjs'

const LINE_GAP = 7.5
const GOLDEN = 2.39996
let made = 0

export const startFrame = () => {
  made = 0
}

function ownMaterial(look) {
  const name = `rubbish${made++}`
  BUNDLE_MATERIALS[name] = look
  return name
}

const poseOf = ({ turn = 0, yaw = 0, basis = null }) => ({ turn, yaw, basis })

function boxDistance({ center, half, round }, x, y, z) {
  const [a, b, c] = [Math.abs(x - center[0]) - half[0] + round, Math.abs(y - center[1]) - half[1] + round, Math.abs(z - center[2]) - half[2] + round]
  return Math.hypot(Math.max(a, 0), Math.max(b, 0), Math.max(c, 0)) + Math.min(Math.max(a, b, c), 0) - round
}

export const box = (center, size, material, round = 0.5) => ({ distance: boxDistance, center, half: size.map((value) => value / 2), round, material, blend: 0 })

function crumpled(radius, material, seed, count, stretch = [1, 1, 1]) {
  const planes = Array.from({ length: count }, (_, index) => {
    const y = 1 - (2 * index + 1) / count
    const flat = Math.sqrt(1 - y * y)
    const angle = index * GOLDEN + seed
    return { normal: unit([Math.cos(angle) * flat + (random(seed, index) - 0.5) * 0.5, y + (random(index, seed) - 0.5) * 0.5, Math.sin(angle) * flat]), reach: radius * (0.7 + 0.3 * random(index + seed, 9)) }
  })
  const distance = (_, x, y, z) => Math.max(...planes.map(({ normal, reach }) => (normal[0] * x) / stretch[0] + (normal[1] * y) / stretch[1] + (normal[2] * z) / stretch[2] - reach)) * Math.min(...stretch)
  return { distance, material, blend: 0 }
}

function crushedBox(size, material, seed, dents) {
  const half = size.map((value) => value / 2)
  const cuts = Array.from({ length: dents }, (_, index) => {
    const side = [0, 1, 2].map((axis) => (random(seed + index * 3, axis + 2) > 0.5 ? 1 : -1))
    if (index < 2) side[2] = 1
    const normal = unit([side[0] * (0.5 + random(seed, index)), side[1] * (0.5 + random(seed + 1, index)), side[2] * 0.6])
    return { normal, reach: normal.reduce((sum, value, axis) => sum + Math.abs(value) * half[axis], 0) * (0.72 + 0.14 * random(seed + 5, index)) }
  })
  const distance = (_, x, y, z) => Math.max(Math.abs(x) - half[0], Math.abs(y) - half[1], Math.abs(z) - half[2], ...cuts.map(({ normal, reach }) => normal[0] * x + normal[1] * y + normal[2] * z - reach))
  return { distance, material, blend: 0 }
}

function bentSheet(width, height, bend, lean, material) {
  const distance = (_, x, y, z) => Math.max(Math.abs(x) - width / 2, Math.abs(y) - height / 2, Math.abs(z - (bend * x * x) / width - (lean * y * y) / height) - 0.7) * 0.66
  return { distance, material, blend: 0 }
}

function printerOf(lines, at, pose, rise) {
  const prints = lines.map((text, index) => printer(at, pose, text, rise + ((lines.length - 1) / 2 - index) * LINE_GAP))
  return (...spot) => {
    const marks = prints.map((print) => print(...spot))
    return marks.includes('ink') ? 'ink' : marks.find((mark) => mark !== null) ?? null
  }
}

const isCode = (row, u, width, seed) => row % 2 === 0 && u > 2 && width - u > 3 && noise(Math.floor(u / 2.5) + seed, row, 1) > 0.5

export function crate([width, height, depth], at, { kind = 'old', seed, text = [], dents = 3, hasTape = random(seed, 6) > 0.4, ink = 'ink', extra = [], reach = 0, ...pose }) {
  const print = text.length ? printerOf(text, at, { ...pose, depth: depth / 2 }, 0) : null
  const lean = (random(seed, 8) - 0.5) * 1.2
  const material = ownMaterial({
    ramp: RAMPS[kind], line: RAMPS[kind][0], shine: 0.2,
    grain: (x, y, z) => (noise(x * 0.8 + seed, y * 0.8, z * 0.8) - 0.5) * 0.16 - (noise(x * 0.17 + seed, y * 0.17, z * 0.17) > 0.57 ? 0.11 : 0) + (y / height) * 0.1,
    swap: (x, y, z) => {
      const [u, v] = [x + width / 2, height / 2 - y]
      if (Math.abs(z) / depth < 0.47) return undefined
      const mark = print?.(x, y, z)
      if (mark === 'ink') return ink
      if (hasTape && Math.abs(x + y * lean - width * 0.12) < 1.3 && !mark) return 'tape'
      if (v < 1.2 || u < 1.1) return `${kind}Light`
      if (height - v < 1.4 || width - u < 1.2) return `${kind}Dark`
      const hasCode = !print && random(seed, 4) > 0.5 && v > 2.5 && height - v > 3
      return hasCode && isCode(Math.floor(v / PIXEL), u, width, seed) ? `${kind}Dark` : undefined
    },
  })
  return part([crushedBox([width, height, depth], material, seed, dents), ...extra], { at, ...poseOf(pose), bound: [0, 0, 0, Math.hypot(width, height, depth) / 2 + 1 + reach] })
}

export function sheet([width, height], at, { kind = 'paper', seed, bend = 1, lean = 0.5, text = '', rise = 0, ink = 'ink', hasLines = true, ...pose }) {
  const print = text ? printer(at, pose, text, rise) : null
  const material = ownMaterial({
    ramp: RAMPS[kind], line: RAMPS[kind][1], shine: 0.1, grain: (x, y) => (noise(x * 0.5 + seed, y * 0.5, 2) - 0.5) * 0.12,
    swap: (x, y, z) => {
      const [u, v] = [x + width / 2, height / 2 - y]
      const mark = print?.(x, y, z)
      if (mark) return mark === 'ink' ? ink : undefined
      const row = Math.floor(v / PIXEL)
      const indent = row % 6 === 3 ? 2.5 : 0
      const isLine = hasLines && row % 2 === 1 && v > 2 && height - v > 2 && u > 2 + indent && u < width * (0.45 + 0.45 * random(row, seed))
      return isLine ? `${kind}Dark` : undefined
    },
  })
  return part([bentSheet(width, height, bend, lean, material)], { at, ...poseOf(pose), bound: [0, 0, 1, Math.hypot(width, height) / 2 + 4 + Math.abs(bend) * width * 0.25 + Math.abs(lean) * height * 0.25] })
}

export const wad = (radius, at, kind, seed) => part([crumpled(radius, kind, seed, 18)], { at, bound: [0, 0, 0, radius * 1.6] })

export function bag(radius, at, seed, turn) {
  const shapes = [
    crumpled(radius, 'bag', seed, 34, [1.1, 0.95, 1]),
    limb([0, radius * 0.8, 0], [1, radius * 1.15, 0], 2, 1.4, 'bag'),
    limb([1, radius * 1.1, 0], [5, radius * 1.42, 1], 1.2, 2, 'bag'),
    limb([1, radius * 1.1, 0], [-3, radius * 1.45, 1], 1.2, 1.8, 'bag'),
  ]
  return part(shapes, { at, turn, bound: [0, 2, 0, radius * 1.7] })
}

export function monitor(at, pose, text) {
  const print = text ? printer(at, { ...pose, depth: 8 }, text, 1) : null
  const screen = ownMaterial({ ...BUNDLE_MATERIALS.screen, swap: (...spot) => (print?.(...spot) === 'ink' ? 'screenText' : undefined) })
  const vents = [-8, -5, -2].map((x) => box([x, -8, 7.4], [1.4, 1.4, 1], 'beigeDark', 0))
  return part([box([0, 0, 0], [25, 20, 15], 'beige', 1.5), box([0, 1, 7.6], [20, 13.4, 1.2], screen, 0.8), box([7.6, -8, 7.4], [3, 1.4, 1], 'screenText', 0.2), ...vents], { at, ...poseOf(pose), bound: [0, 0, 0, 20] })
}

export function eyeball(at, radius, { lid, look, mood }) {
  const brow = radius * (1.05 - lid)
  return part([
    ball([0, 0, -2], [radius * 1.32, radius * 1.24, radius], 'hole'),
    ball([0, 0, 0], [radius, radius, radius], 'eye'),
    ball([look[0] * radius, look[1] * radius, radius * 0.93], [radius * 0.26, radius * 0.66, radius * 0.22], 'pupil'),
    limb([-radius * 1.25, brow + radius * mood, radius * 0.5], [radius * 1.25, brow - radius * mood, radius * 0.5], radius * 0.42, radius * 0.42, 'old'),
  ], { at, bound: [0, 0, 0, radius * 2.2] })
}
