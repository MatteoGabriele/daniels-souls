import { ball, limb, noise, part } from '#engine/baker'
import { SHOE_MATERIALS } from './shoe.mjs'

const SIZE = 1.12
const ARM = { thick: 4.2, segment: 21.5, shoulder: [16.7, 21, 12.4] }

const SPIKES = [
  [7, 8, 3, 1.7],
  [6, 13, 4.5, 1.6],
  [-6, 9, 4, 1.6],
  [1, 6, 7, 1.7],
  [0, 12, 7, 1.6],
]

const DARK_LINE = '#4a1220'

const FINGER_TEETH = [0, 0.7, 0.2]
const THUMB_TEETH = [0, -0.2, 0.7]

const grain = (amount) => {
  function bumpAt(x, y, z) {
    const height = noise(x * 0.5, y * 0.5, z * 0.5)

    return (height - 0.5) * amount
  }

  return bumpAt
}

const EYE_RAMP = ['#050408', '#0a080e', '#16121c', '#2c2834', '#8a8a9c', '#ffffff']

export const KING_MATERIALS = {
  ...SHOE_MATERIALS,
  shell: {
    ramp: ['#1e0818', '#43101f', '#741a26', '#a62c2e', '#cc5040', '#ea8a68', '#ffd0a8'],
    grain: grain(0.2),
    shine: 0.4,
  },
  spike: { ramp: ['#43101f', '#8c3030', '#cc6c4c', '#f4b888', '#fff0d0'], line: DARK_LINE },
  belly: { ramp: ['#4a2430', '#86504c', '#c09078', '#ecccac', '#fff0d8'], line: DARK_LINE },
  mouth: { ramp: ['#38101e', '#702a2e', '#a85a48', '#dc9878', '#fcd8b4'] },
  leg: {
    ramp: ['#200818', '#4a1220', '#7e2028', '#b03a34', '#d8684e', '#f6a882'],
    grain: grain(0.2),
  },
  joint: { ramp: ['#40141e', '#84383a', '#c47860', '#f0b894', '#ffe8cc'], line: DARK_LINE },
  claw: {
    ramp: ['#1e0818', '#481020', '#7c1e28', '#ae3230', '#d65c46', '#f29a74', '#ffd8b4'],
    grain: grain(0.16),
    shine: 0.4,

    swap: (x, y) => {
      if (y > 27.5 + noise(x, y, 3) * 1.5) {
        return 'tip'
      }

      return undefined
    },
  },
  tip: { ramp: ['#08060c', '#120e18', '#1e1a26', '#302a38', '#524a58', '#a49ca8'] },
  tooth: { ramp: ['#584048', '#a08884', '#e0d0bc', '#fffaec'], line: DARK_LINE },
  crease: { ramp: ['#1a060c', '#1a060c'], line: '#1a060c' },
  eye: { ramp: EYE_RAMP, shine: 1.1, gloss: 40, isExact: true },
  rage: {
    ramp: ['#1a0408', '#2c060c', '#5a0c12', '#b81c1c', '#ff5038', '#ffd8a8'],
    shine: 1.1,
    gloss: 26,
    isExact: true,
  },
}

const clawBumps = (x, y, z) => -noise(x * 0.8, y * 0.8, z * 0.8) * 0.5

export const clawParts = (pose, at) => {
  const parts = pose.claws.flatMap((claw, index) => {
    const side = index === 0 ? -1 : 1

    return [arm(claw, side, at), hand(claw, side, pose.open)]
  })

  return parts
}

function arm({ x, y, z, bend }, side, at) {
  const { thick, segment } = ARM
  const shoulder = [side * ARM.shoulder[0] + at[0], ARM.shoulder[1] + at[1], ARM.shoulder[2]]
  const dx = x - shoulder[0]
  const dy = y - shoulder[1]
  const reach = Math.max(1, Math.hypot(dx, dy))
  const rise = Math.sqrt(Math.max(0, segment ** 2 - (reach / 2) ** 2))

  const elbow = [
    shoulder[0] + dx / 2 + (bend * Math.abs(dy) * rise) / reach,
    shoulder[1] + dy / 2 + (Math.abs(dx) * rise) / reach,
    (shoulder[2] + z) / 2 + 1,
  ]

  return part(
    [
      limb(shoulder, elbow, thick, thick * 1.15, 'leg'),
      ball(elbow, [thick * 1.3, thick * 1.2, thick * 1.3], 'joint'),
      limb(elbow, [x, y, z], thick * 1.05, thick * 1.1, 'leg'),
      limb(elbow, [elbow[0] + side * 3, elbow[1] + 6, elbow[2] + 2], 1.8, 0.3, 'spike'),
    ],
    { bound: [(shoulder[0] + x) / 2, (shoulder[1] + y) / 2, shoulder[2] + 4, 40] },
  )
}

function hand({ x, y, z, angle }, side, open) {
  const turn = open * 0.62 - 0.12
  const cos = Math.cos(turn)
  const sin = Math.sin(turn)

  const thumb = (px, py, pz) => [
    -3.6 + (px + 3.6) * cos - (py - 16) * sin,
    16 + (px + 3.6) * sin + (py - 16) * cos,
    pz,
  ]

  const shapes = [
    ball([0, 9, 0], [9, 10, 7.3], 'claw'),
    ball([3.4, 12, 0.6], [6.7, 8, 6.9], 'claw', 2),
    limb([6, 15, 0], [10, 23, 0], 5.5, 3.9, 'claw', 3),
    limb([10, 23, 0], [5.6, 32.5, 0.6], 3.9, 1.5, 'claw', 2),
    limb(thumb(-4.4, 16, 1), thumb(-8.4, 23, 1), 4.6, 3.7, 'claw'),
    limb(thumb(-8.4, 23, 1), thumb(-3, 32, 0.8), 3.7, 1.4, 'claw', 2),
    ball([0, 0, 0], [5, 4.2, 5], 'joint'),
    ...SPIKES.map(([px, py, pz, radius]) =>
      limb([px, py, pz], [px * 1.75, py + 3, pz * 1.6], radius * 1.25, 0.3, 'spike'),
    ),
  ]

  for (let i = 0; i < 3; i++) {
    shapes.push(
      ball([6.2 + FINGER_TEETH[i], 20 + i * 3, 1.6], [1.5, 1, 1.5], 'tooth'),
      ball(thumb(-5.3 + THUMB_TEETH[i], 20.5 + i * 3, 1.8), [1.4, 1, 1.4], 'tooth'),
    )
  }

  return part(shapes, {
    at: [x, y, z],
    turn: -angle,
    flip: side,
    size: SIZE,
    bound: [0, 15, 0, 24],
    bumps: clawBumps,
  })
}
