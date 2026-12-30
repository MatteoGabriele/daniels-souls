import { clawParts, KING_MATERIALS } from './kingClaw.mjs'
import { ball, limb, noise, part } from '#engine/baker'
import { shoe } from './shoe.mjs'

export { KING_MATERIALS }

const SHELL = { width: 27, height: 16, depth: 20, y: 25 }

const SPINES = [
  [-15, 5, 2.8, 8],
  [15, 5, 2.8, 8],
  [-7, 10, 2.3, 6],
  [7, 10, 2.3, 6],
  [0, 2, 3, 9],
  [-9, -4, 2.8, 9],
  [9, -4, 2.8, 9],
  [-19, -3, 2.6, 8],
  [19, -3, 2.6, 8],
]

const SIDE_SPIKES = 6

const LEGS = [
  { foot: 26, depth: 16, knee: 37, rise: 34, hip: 9 },
  { foot: 44, depth: 9, knee: 46, rise: 39, hip: 3 },
  { foot: 61, depth: 1, knee: 53, rise: 40, hip: -4 },
  { foot: 52, depth: -14, knee: 46, rise: 44, hip: -9 },
]

const LEG = 3.2
const ANKLE = 11.5
const BARE_LEG = { side: 1, index: 0 }
const EYE = { x: 6, y: 36.5 }

const SHIN_SHARES = [0.52, 0.52, 0.5]

const groove = (x, z) => {
  const isMiddle = Math.abs(x) < 12
  const middleDistance = z + 3 + Math.cos(x * 0.25) * 2
  const middleGroove = isMiddle ? Math.exp(-(middleDistance ** 2)) : 0
  const sideDistance = (Math.abs(x) - 7 - Math.abs(z + 1) * 0.35) / 1.1
  const sideGroove = Math.exp(-(sideDistance ** 2))

  return sideGroove + middleGroove
}

const shellBumps = (x, y, z, material) => {
  if (material === 'shell') {
    return groove(x, z) * 0.9 - noise(x * 0.7, y * 0.7, z * 0.7) * 0.7
  }

  return 0
}

export function kingParts(pose) {
  const at = [pose.dx ?? 0, pose.dy ?? 0, 0]

  const sides = [-1, 1]

  const legs = sides.flatMap((side) =>
    LEGS.flatMap((_, index) => legParts(pose, side, LEGS.length - 1 - index)),
  )

  return [shell(at), eyes(pose, at), ...legs, ...clawParts(pose, at)]
}

function shell(at) {
  const { width, height, depth, y } = SHELL

  const shapes = [
    ball([0, y, 0], [width, height, depth], 'shell'),
    ball([0, y + 5.6, -2], [width * 0.72, height * 0.95, depth * 0.8], 'shell', 6),
    ball([0, 18.5, 1], [width * 0.76, 9, depth * 0.8], 'belly', 2),
  ]

  const sides = [-1, 1]

  for (const side of sides) {
    for (let i = 0; i < SIDE_SPIKES; i++) {
      const across = side * Math.sin(0.3 + (i / SIDE_SPIKES) * 1.25)
      const front = Math.cos(0.3 + (i / SIDE_SPIKES) * 1.25)

      shapes.push(
        limb(
          [across * (width - 2), 25.5, front * (depth - 2)],
          [across * (width + 7), 27, front * (depth + 4.9)],
          2.2,
          0.4,
          'spike',
          1,
        ),
      )
    }

    shapes.push(
      ball([side * 3.7, 17.5, 16], [3.5, 6.2, 2.8], 'mouth'),
      limb([side * 6.6, 21, 16.4], [side * 3.4, 12.6, 18.8], 1.7, 1.1, 'joint'),
    )
  }

  for (const [x, z, radius, length] of SPINES) {
    const top = y + height * Math.sqrt(1 - (x / width) ** 2 - (z / depth) ** 2) * 1.12

    shapes.push(limb([x, top, z], [x * 1.12, top + length, z * 1.05], radius, 0.3, 'spike', 1))
  }

  return part(shapes, { at, bound: [0, 24, 2, width + 16], bumps: shellBumps })
}

function eyes({ mad = 0, lid = 0 }, at) {
  const sides = [-1, 1]

  const shapes = sides.flatMap((side) => {
    const x = side * (EYE.x - mad * 1.5)
    const y = EYE.y - mad * 2
    const z = 21 + mad * 2
    const stalk = limb([side * (EYE.x - 1), 26, 17], [x, y, z], 2.3, 1.9, 'joint')

    if (lid === 1) {
      return [
        stalk,
        ball([x, y, z], [3.9, 3.7, 3.5], 'leg'),
        limb([x - 2.8, y - 1, z + 2.8], [x, y + 0.6, z + 3.6], 0.75, 0.75, 'crease'),
        limb([x, y + 0.6, z + 3.6], [x + 2.8, y - 1, z + 2.8], 0.75, 0.75, 'crease'),
      ]
    }

    const drop = mad * 1.1 + lid * 4.6

    const eyeMaterial = mad === 1 ? 'rage' : 'eye'

    return [
      stalk,
      ball([x, y, z], [3.9, 3.7, 3.5], eyeMaterial),
      ball(
        [x + side * mad * 1.2, y + 2.9 - drop, z - 1.6 + Math.max(mad, lid * 2)],
        [3.9, 1.7 + mad * 0.5, 3.4],
        'leg',
      ),
    ]
  })

  return part(shapes, { at, bound: [0, 31, 20, 22] })
}

function legParts({ dx = 0, dy = 0, step, dangle = 0, isBare = false }, side, index) {
  const { foot: reach, depth, knee: kneeX, rise, hip: hipZ } = LEGS[index]
  const sidePhase = side > 0 ? 0 : 1.6
  const phase = (step ?? 0) + index * 2.1 + sidePhase
  const stepLift = step === undefined ? 0 : Math.max(0, Math.sin(phase)) * 5
  const lift = dangle || stepLift
  const stepShift = step === undefined ? 0 : Math.cos(phase) * 3.5
  const footX = side * (reach - dangle) + stepShift
  const hip = [side * (SHELL.width * 0.62 - index) + dx, 20 + dy, hipZ]
  const top = [footX - side * 3.6, ANKLE + lift, depth]
  const knee = [side * kneeX + dx * 0.5, rise + dy + lift * 0.7, (hipZ + depth) / 2]
  const shin = top.map((value, axis) => value + (knee[axis] - value) * SHIN_SHARES[axis])

  const shapes = [
    limb(hip, knee, LEG * 1.1, LEG * 0.95, 'leg'),
    ball(knee, [LEG * 1.12, LEG * 1.05, LEG * 1.1], 'joint'),
    limb(knee, shin, LEG * 0.9, LEG * 0.72, 'leg'),
    ball(shin, [LEG * 0.85, LEG * 0.8, LEG * 0.85], 'joint'),
    limb(shin, top, LEG * 0.72, LEG * 0.55, 'leg'),
  ]

  const jointShares = [0.35, 0.75]

  for (const share of jointShares) {
    const [x, y, z] = hip.map((value, axis) => value + (knee[axis] - value) * share)

    shapes.push(
      limb([x, y + LEG * 0.7, z], [x + side * 1.6, y + LEG + 3, z + 1], 1.3, 0.3, 'spike'),
    )
  }

  const isBareLeg = isBare && side === BARE_LEG.side && index === BARE_LEG.index

  if (isBareLeg) {
    shapes.push(
      ball(top, [LEG * 0.7, LEG * 0.65, LEG * 0.7], 'joint'),
      limb(top, [footX + side * 1.5, lift + 0.4, depth + 1], LEG * 0.62, 0.5, 'spike'),
    )
  }

  const leg = part(shapes, {
    bound: [(hip[0] + top[0]) / 2, 20 + dy / 2 + lift / 2, (hipZ + depth) / 2, 30],
  })

  return isBareLeg ? [leg] : [leg, shoe([footX, lift, depth], side)]
}
