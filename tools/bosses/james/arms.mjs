import { ball, limb, part } from '../shapes.mjs'
import { boundOf, clothFolds, mirror, piece } from './piece.mjs'
import { add, BODY, BONES, cross, dot, lerp, limitBend, middleJoint, scale, sub, toWorld, unit } from './skeleton.mjs'

const WRIST_LIMIT = 0.4
const SHOULDER = [35, 98, 10]

export function arm(grip, side, lift) {
  const shoulder = lift(mirror(SHOULDER, side))
  const { joint: elbow, end: wrist } = middleJoint(shoulder, grip.wrist, BONES.upperArm, BONES.forearm, mirror(grip.pole, side))
  const hem = lerp(shoulder, elbow, 0.68)
  const sleeve = [ball(shoulder, [12, 12, 12], 'sleeve'), limb(shoulder, hem, 11.5, 10.8, 'sleeve', 3)]
  const belly = lerp(elbow, wrist, 0.3)
  const flesh = [
    limb(lerp(shoulder, elbow, 0.4), elbow, 8.2, 6.8, 'skin'), ball(elbow, [6.8, 6.8, 6.8], 'skin', 2),
    limb(elbow, belly, 7, 7.4, 'skin', 2), limb(belly, wrist, 7.4, 4.4, 'skin', 2),
  ]
  return [
    piece(sleeve, { bumps: clothFolds(0.32, 1.1) }), piece([limb(lerp(shoulder, elbow, 0.67), lerp(shoulder, elbow, 0.71), 11.3, 11.3, 'collar')]),
    piece(flesh), hand(wrist, { ...grip, aim: limitBend(unit(sub(wrist, elbow)), unit(grip.aim), WRIST_LIMIT) }, side),
  ]
}

function hand(wrist, { aim: ahead, palm, curl, spread }, side) {
  const inward = unit(sub(palm, scale(ahead, dot(palm, ahead))))
  const across = cross(inward, ahead)
  const thumbSide = side
  const shapes = [ball([0, 0, 2], [4.6, 3.6, 5], 'skin'), ball([0, 0, 8], [6.4, 3.3, 7], 'skin', 2), ball([thumbSide * 4.4, 1.4, 5], [3.2, 2.9, 4.6], 'skin', 2)]
  ;[-5.4, -1.8, 1.8, 5.4].forEach((x, i) => {
    const long = [0.86, 1, 1.04, 0.94][thumbSide > 0 ? i : 3 - i]
    const fan = (x / 5.4) * spread * 0.45
    const step = (from, angle, length) => add(from, [Math.sin(fan) * length * long, Math.sin(angle) * length * long, Math.cos(fan) * Math.cos(angle) * length * long])
    const knuckle = [x, 0.2, 13]
    const middle = step(knuckle, curl * 0.9, 6.4)
    const joint = step(middle, curl * 2, 4.6)
    const tip = step(joint, curl * 2.8, 3.4)
    shapes.push(limb(knuckle, middle, 1.85, 1.75, 'skin'), limb(middle, joint, 1.75, 1.65, 'skin'), limb(joint, tip, 1.65, 1.5, 'skin'))
  })
  for (const x of [-3.6, 0, 3.6]) shapes.push(limb([x, -1.2, 12.5], [x, -0.6, 16.5], 0.8, 0.7, 'lid'))
  const base = [thumbSide * 6, 1.6, 6]
  const mid = [thumbSide * (8.2 + spread * 2.4), 4 + curl * 2, 11]
  const tip = [thumbSide * (8 + spread * 4.6), 6 + curl * 3, 15.5]
  shapes.push(limb(base, mid, 2.6, 2.2, 'skin', 1), limb(mid, tip, 2.2, 1.8, 'skin'), ball(add(tip, [thumbSide * 0.8, 0.9, 0.4]), [1.1, 1.1, 1.3], 'nail'))
  return part(shapes, { basis: [across, inward, ahead].map((axis) => toWorld(BODY, axis)), at: toWorld(BODY, wrist), bound: boundOf(shapes) })
}
