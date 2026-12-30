import { ball, limb } from '#engine/baker'
import { hand } from './hand.mjs'
import { clothFolds, mirror, piece } from './piece.mjs'
import { BONES, lerp, limitBend, middleJoint, sub, unit } from './skeleton.mjs'

const WRIST_LIMIT = 0.4
const SHOULDER = [35, 98, 10]

export function arm(grip, side, lift) {
  const shoulder = lift(mirror(SHOULDER, side))

  const { joint: elbow, end: wrist } = middleJoint(
    shoulder,
    grip.wrist,
    BONES.upperArm,
    BONES.forearm,
    mirror(grip.pole, side),
  )

  const hem = lerp(shoulder, elbow, 0.68)

  const sleeve = [
    ball(shoulder, [12, 12, 12], 'sleeve'),
    limb(shoulder, hem, 11.5, 10.8, 'sleeve', 3),
  ]

  const belly = lerp(elbow, wrist, 0.3)

  const flesh = [
    limb(lerp(shoulder, elbow, 0.4), elbow, 8.2, 6.8, 'skin'),
    ball(elbow, [6.8, 6.8, 6.8], 'skin', 2),
    limb(elbow, belly, 7, 7.4, 'skin', 2),
    limb(belly, wrist, 7.4, 4.4, 'skin', 2),
  ]

  return [
    piece(sleeve, { bumps: clothFolds(0.32, 1.1) }),
    piece([limb(lerp(shoulder, elbow, 0.67), lerp(shoulder, elbow, 0.71), 11.3, 11.3, 'collar')]),
    piece(flesh),
    ...hand(
      wrist,
      { ...grip, aim: limitBend(unit(sub(wrist, elbow)), unit(grip.aim), WRIST_LIMIT) },
      side,
    ),
  ]
}
