import { ball, limb, part } from '#engine/baker'
import { boundOf } from './piece.mjs'
import { BODY, toWorld } from './skeleton.mjs'
import { add, cross, dot, scale, subtract, unit } from '../../vector.mjs'

const FINGERS = [
  { knuckle: [4.8, 0.1, 13.2], length: 14, radius: 1.85, fan: 0.32, droop: 0 },
  { knuckle: [1.6, -0.4, 13.9], length: 15.4, radius: 1.9, fan: 0.07, droop: 0.03 },
  { knuckle: [-1.6, -0.2, 13.1], length: 14.4, radius: 1.8, fan: -0.2, droop: 0.08 },
  { knuckle: [-4.5, 0.5, 11.6], length: 11.4, radius: 1.55, fan: -0.5, droop: 0.14 },
]

const PHALANGES = [
  { share: 0.46, bend: 0.8 },
  { share: 0.31, bend: 2.1 },
  { share: 0.23, bend: 2.9 },
]

const TAPER = 0.1

const THUMB = {
  base: [3.2, 1, 3],
  bones: [
    { length: 6.6, splay: 0, bend: 0 },
    { length: 5.4, splay: -0.12, bend: 0.12 },
    { length: 4.4, splay: -0.24, bend: 0.3 },
  ],
  radii: [2.9, 2.3, 2.1, 1.6],
}

const direction = (side, bend) => [
  Math.sin(side) * Math.cos(bend),
  Math.sin(bend),
  Math.cos(side) * Math.cos(bend),
]

export function hand(wrist, { aim: ahead, palm, curl, spread }, thumbSide) {
  const inward = unit(subtract(palm, scale(ahead, dot(palm, ahead))))
  const handAxes = [cross(inward, ahead), inward, ahead]
  const basis = handAxes.map((axis) => toWorld(BODY, axis))
  const flip = ([x, y, z]) => [x * thumbSide, y, z]

  const toPart = (shapes) =>
    part(shapes, { basis, at: toWorld(BODY, wrist), bound: boundOf(shapes) })

  const handParts = [
    palmOf(flip),
    thumbOf(flip, curl, spread),
    ...FINGERS.map((finger) => fingerOf(finger, flip, curl, spread)),
  ]

  return handParts.map(toPart)
}

function palmOf(flip) {
  const bones = FINGERS.map(({ knuckle: [x, y, z], radius }) =>
    limb(flip([x * 0.5, 0, 0.5]), flip([x, y, z]), 2.7, radius + 0.35, 'skin', 2.5),
  )

  return [
    ball([0, 0, 0], [4.5, 3.6, 4.6], 'skin'),
    ...bones,
    ball(flip([-3.4, 1.2, 5]), [2.5, 2.4, 4.6], 'skin', 2),
    ball(flip([3.4, 1.4, 5.4]), [2.8, 2.6, 4.4], 'skin', 2),
  ]
}

function fingerOf({ knuckle, length, radius, fan, droop }, flip, curl, spread) {
  const side = fan * spread * (1 - curl * 0.8)
  let from = knuckle

  const bones = PHALANGES.map(({ share, bend }, i) => {
    const to = add(
      from,
      scale(direction(side, (curl + droop * (0.4 + curl)) * bend), length * share),
    )

    const bone = limb(
      flip(from),
      flip(to),
      radius * (1 - TAPER * i),
      radius * (1 - TAPER * (i + 1)),
      'skin',
      0.6,
    )

    from = to

    return bone
  })

  return bones
}

function thumbOf(flip, curl, spread) {
  let from = THUMB.base

  const bones = THUMB.bones.map(({ length, splay, bend }, i) => {
    const to = add(
      from,
      scale(direction(0.4 + spread * 0.5 + splay, 0.3 + curl * 0.8 + bend), length),
    )

    const bone = limb(flip(from), flip(to), THUMB.radii[i], THUMB.radii[i + 1], 'skin', 1)

    from = to

    return bone
  })

  return [...bones, ball(flip(add(from, [0.9, -0.7, -0.2])), [0.9, 1, 1.4], 'nail')]
}
