import { faceOf } from './face.mjs'
import { heapCores, heapThings } from './heap.mjs'
import { flyingGlove, hookBox } from './hook.mjs'
import { legsOf } from './legs.mjs'
import { printFacing } from './printer.mjs'
import { crate, monitor, sheet, startFrame } from './rubbish.mjs'
import { middleOf, mirror, random, spin } from './space.mjs'
import { cable } from './wires.mjs'

const LOBES = [
  { center: [0, 48, 0], radii: [38, 24, 24], count: 78 },
  { center: [14, 69, -2], radii: [27, 17, 19], count: 40 },
  { center: [-29, 56, 2], radii: [18, 17, 18], count: 26 },
]

const FREE_SPOTS = [
  [-19, 45, 21, 13],
  [-31, 63, 10, 9],
  [-9, 64, 12, 11],
  [21, 63, 17, 9],
  [20, 42, 14, 8],
]

const SIGNS = [
  {
    make: crate,
    size: [30, 14, 12],
    at: [22, 63, 28],
    look: { kind: 'old', text: ['VENDOR'], turn: 0.16, seed: 4, hasTape: false },
  },
  {
    make: crate,
    size: [18, 13, 11],
    at: [20, 42, 33],
    look: { kind: 'js', text: ['JS'], turn: -0.2, seed: 9, hasTape: false },
  },
  {
    make: crate,
    size: [20, 13, 11],
    at: [-1, 81, 19],
    look: { kind: 'css', text: ['CSS'], turn: 0.16, seed: 12, hasTape: false },
  },
  {
    make: sheet,
    size: [25, 17],
    at: [43, 46, 31],
    look: { kind: 'types', text: 'D.TS', ink: 'white', turn: -0.26, seed: 5, bend: -2, rise: 3 },
  },
  {
    make: sheet,
    size: [21, 13],
    at: [-42, 48, 26],
    look: { kind: 'pink', text: 'TODO', turn: 0.24, seed: 6, bend: -1.4, rise: 2, hasLines: false },
  },
]

const SCREEN = { at: [30, 85, 14], turn: -0.2, yaw: 0.2 }
const SHOULDER = [-40, 56, 6]
const STEEP = 0.6
const FLOOR_BOX = 8.8

export const REST = [-63, 28]

const isFree = ([x, y]) => {
  const isBlocked = FREE_SPOTS.some(([left, top, width, height]) => {
    const across = (x - left) / width
    const down = (y - top) / height

    return across ** 2 + down ** 2 < 1
  })

  return !isBlocked
}

function standing({
  time = 0,
  tip = 0,
  pivot = [0, 20],
  dx = 0,
  dy = 0,
  lag = 0,
  feet = {},
  isStiff = false,
  arm,
  isTorn = false,
  reach = 0,
  gape = 0,
  look = [-0.35, -0.05],
  lid = 0.3,
}) {
  const wave = Math.sin(time)

  const shiftOf = ([, y]) => {
    const drag = (lag * Math.max(0, y - 25)) / 50
    const sway = wave * 0.8 * (y / 60)
    const bob = Math.sin(time * 2) * 0.6

    return [dx + drag + sway, dy + bob]
  }

  const carry = ([x, y, z]) => {
    const shift = shiftOf([x, y])
    const cos = Math.cos(tip)
    const sin = Math.sin(tip)
    const across = x - pivot[0]
    const up = y - pivot[1]

    return [
      pivot[0] + across * cos - up * sin + shift[0],
      pivot[1] + across * sin + up * cos + shift[1],
      z,
    ]
  }

  const lean = (piece, spot = middleOf(piece)) => spin(piece, pivot, tip, shiftOf(spot))
  const isSteep = Math.abs(tip) >= STEEP

  const sign = ({ make, size, at, look: paint }) => {
    if (isSteep) {
      return lean(make(size, at, paint), at)
    }

    return make(size, carry(at), { ...paint, turn: paint.turn + tip })
  }

  const carryHip = isStiff ? (hip) => hip : carry
  const legs = legsOf(feet, carryHip)
  const [x, y, turn, bend] = arm ?? [REST[0] + dx, REST[1] + dy + wave * 1.2, wave * 0.04]

  const heapPieces = [...heapCores(LOBES), ...heapThings(LOBES, 5, isFree)]
  const screenText = isSteep ? '' : '?'
  const legPieces = isStiff ? legs.map((piece) => spin(piece, pivot, tip, [dx, dy])) : legs
  const glovePieces = reach > 0 ? flyingGlove([x, y], turn, reach) : []

  const mouth = wave * 0.5 + gape
  const sway = wave * 1.6 - tip * 10
  const facePieces = faceOf({ gape: mouth, sway, lid, look })

  return [
    ...heapPieces.map((piece) => lean(piece)),
    ...SIGNS.map(sign),
    ...facePieces.map((piece) => lean(piece, [0, 55])),
    monitor(carry(SCREEN.at), { turn: SCREEN.turn + tip, yaw: SCREEN.yaw }, screenText),
    ...legPieces,
    ...armOf(carry(SHOULDER), [x, y], bend),
    hookBox([x, y, 19], turn, isTorn),
    ...glovePieces,
  ]
}

function armOf(shoulder, [x, y], bend = [(shoulder[0] + x) / 2 - 8, Math.max(shoulder[1], y) + 4]) {
  const materials = ['cable', 'red', 'cable']

  const cables = materials.map((material, index) =>
    cable(
      [
        [shoulder[0], shoulder[1] + index * 3 - 3, 6 + index * 3],
        [bend[0] + index * 1.6, bend[1] + index * 2.6, 13 + index],
        [x, y + 6, 17],
      ],
      { material, steps: 14 },
    ),
  )

  return cables
}

// Each thing flies away and lands by itself.
function thrown(piece, seed, time) {
  const middle = middleOf(piece)
  const age = time * 0.95

  const speed = {
    x: middle[0] * 0.55 + (random(seed, 91) - 0.5) * 46,
    y: 14 + random(seed, 92) * 34,
  }

  const x = middle[0] + speed.x * Math.min(age, 1.5)
  const floor = 4 + Math.max(0, 1 - Math.abs(x) / 82) * 13 * random(seed, 93)
  const y = Math.max(floor, middle[1] + speed.y * age - 78 * age * age)

  return spin(piece, middle, (random(seed, 94) - 0.5) * 5 * Math.min(age, 1.1), [
    x - middle[0],
    y - middle[1],
  ])
}

function collapsed({ fall, hasBox = true }) {
  const throwAll = (pieces, seed) => pieces.map((piece, index) => thrown(piece, seed + index, fall))
  const boxY = Math.max(FLOOR_BOX, 28 + 16 * fall - 78 * fall * fall)

  const isBoxFalling = boxY > FLOOR_BOX
  const boxTurn = isBoxFalling ? fall * 1.3 : 0
  const boxPieces = hasBox ? [hookBox([REST[0] - 2, boxY, 19], boxTurn)] : []
  const heapPieces = fall < 0.25 ? heapCores(LOBES) : []
  const facePieces = fall < 0.3 ? faceOf({ gape: 0, sway: 0, lid: 0.3, look: [-0.35, -0.05] }) : []

  return [
    ...heapPieces,
    ...throwAll(heapThings(LOBES, 5, isFree), 0),
    ...throwAll(
      SIGNS.map(({ make, size, at, look }) => make(size, at, look)),
      200,
    ),
    ...facePieces,
    thrown(monitor(SCREEN.at, SCREEN, ''), 210, fall),
    ...throwAll(
      legsOf({}, (hip) => hip),
      230,
    ),
    ...boxPieces,
  ]
}

export function bundleParts({ side, ...pose }) {
  startFrame()

  const direction = side === 'right' ? -1 : 1

  printFacing(direction)

  const parts = pose.fall === undefined ? standing(pose) : collapsed(pose)

  return side === 'right' ? parts.map(mirror) : parts
}
