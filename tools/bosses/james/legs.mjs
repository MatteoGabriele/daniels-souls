import { ball, limb, noise, part, slab } from '#engine/baker'
import { mirror, piece } from './piece.mjs'
import { BODY, BONES, middleJoint, toWorld } from './skeleton.mjs'
import { add, cross, mix, unit } from '../../vector.mjs'

const HIP = [13, 40, 0]
const KNEE_POLE = { near: [0.42, 1, 0.55], far: [-0.42, 1, 0.55] }
const ANKLE = { near: [21, 23, 33], far: [-21, 23, 37] }
const SHOE = 2.25

export function leg(side) {
  const name = side > 0 ? 'near' : 'far'
  const hip = mirror(HIP, side)

  const { joint: knee, end: ankle } = middleJoint(
    hip,
    ANKLE[name],
    BONES.thigh,
    BONES.shin,
    KNEE_POLE[name],
  )

  const down = (share) => mix(knee, ankle, share)
  const back = [0, -1, -5]

  const cloth = [
    limb(hip, mix(hip, knee, 0.55), 15.5, 13.6, 'jeans'),
    limb(mix(hip, knee, 0.55), knee, 13.6, 10.6, 'jeans', 3),
    ball(add(knee, [0, 0.5, 1.5]), [10.4, 10.6, 10], 'jeans', 3),
    limb(knee, down(0.32), 10.4, 9.4, 'jeans', 3),
    ball(add(down(0.3), back), [9.4, 14, 9.6], 'jeans', 4),
    limb(down(0.32), down(0.86), 9.4, 8.2, 'jeans', 3),
  ]

  const cuffs = [limb(down(0.84), down(0.92), 9.3, 9.3, 'cuff')]

  const folds = (x, y, z) => {
    const kneeDistance = Math.hypot(x - knee[0], y - knee[1], z - knee[2])
    const near = Math.exp(-(((kneeDistance - 11) / 8) ** 2))
    const low = Math.max(0, (46 - y) / 20)

    const roughness = noise(x * 0.15, y * 0.1, z * 0.15) * 5
    const wave = Math.sin((y - z * 0.6) * 0.55 + roughness)
    const depth = 0.5 + near * 1.1 + Math.min(1, low) * 0.9

    return -Math.abs(wave) * depth
  }

  return [piece(cloth, { bumps: folds }), piece(cuffs), shoe(ankle, side)]
}

function shoe(ankle, side) {
  const out = side * 0.2
  const toe = unit([Math.sin(out), 0, Math.cos(out)])
  const across = cross(toe, [0, 1, 0])
  const at = toWorld(BODY, [ankle[0] + toe[0] * 7.5, ankle[1] - 11, ankle[2] + toe[2] * 7.5])

  return part(
    [
      slab(-4.4, 4.4, 3.3, 3.5, 0, 2.6, 0.5, 'shoe'),
      ball([-3.6, 4.2, 0], [4.1, 4, 3.3], 'shoe', 1.5),
      ball([3.6, 3, 0], [4.9, 2.8, 3.4], 'shoe', 1.5),
      limb([-2.6, 5.6, 0], [3.2, 3.8, 0], 2.9, 2.3, 'shoe', 2),
      limb([-3.6, 5, 0], [-3.4, 8, 0], 3.3, 3, 'shoe', 1.5),
    ],
    {
      basis: [toWorld(BODY, toe), [0, 1, 0], toWorld(BODY, across)],
      at,
      size: SHOE,
      bound: [0, 4, 0, 12],
    },
  )
}
