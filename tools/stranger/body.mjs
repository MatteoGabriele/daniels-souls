import { clamp } from './vector.mjs'

export const BODY = {
  hip: { y: 8.6, size: [5.7, 3, 4.67] },
  belly: { y: 11.4, front: 2.6, size: [7.2, 5.1, 6.2] },
  chest: { y: 15, size: [5.7, 3.6, 4] },
  shoulder: { y: 16.6, half: 5.2 },
  waist: 9.2,
  leg: { thigh: 2.9, calf: 2.1, ankle: 1.7 },
  arm: { upper: 2.2, elbow: 1.8, wrist: 1.45 },
}

function blend(a, b, softness) {
  const overlap = Math.max(softness - Math.abs(a - b), 0) / softness

  return Math.min(a, b) - overlap * overlap * softness * 0.25
}

function ellipsoid(point, center, size) {
  const offset = point.map((value, axis) => value - center[axis])
  const near = Math.hypot(...offset.map((value, axis) => value / size[axis]))
  const slope = Math.hypot(...offset.map((value, axis) => value / size[axis] ** 2))

  if (slope < 1e-6) {
    return -Math.min(...size)
  }

  return (near * (near - 1)) / slope
}

function limb(point, from, to, startWidth, endWidth) {
  const axis = to.map((value, i) => value - from[i])
  const offset = point.map((value, i) => value - from[i])

  const dot = offset[0] * axis[0] + offset[1] * axis[1] + offset[2] * axis[2]
  const squaredLength = axis[0] ** 2 + axis[1] ** 2 + axis[2] ** 2
  const along = clamp(dot / squaredLength, 0, 1)

  return (
    Math.hypot(...offset.map((value, i) => value - axis[i] * along)) -
    (startWidth + (endWidth - startWidth) * along)
  )
}

function torso(point) {
  const { hip, belly, chest, shoulder } = BODY
  let distance = ellipsoid(point, [0, hip.y, -0.4], hip.size)

  distance = blend(distance, ellipsoid(point, [0, belly.y, belly.front], belly.size), 1.6)
  distance = blend(distance, ellipsoid(point, [0, chest.y, 0], chest.size), 1.6)

  const sides = [-1, 1]

  for (const side of sides) {
    distance = blend(
      distance,
      ellipsoid(
        point,
        [side * chest.size[0] * 0.45, chest.y - 0.7, chest.size[2] * 0.62],
        [2.1, 1.8, 1.7],
      ),
      0.9,
    )
  }

  return blend(
    distance,
    limb(point, [-shoulder.half, shoulder.y, -0.3], [shoulder.half, shoulder.y, -0.3], 1.7, 1.7),
    1.6,
  )
}

const legsOf = (legs) => {
  function distanceTo(point) {
    const { thigh, calf, ankle } = BODY.leg

    const distances = legs.map(({ joints: [hip, knee, heel] }) =>
      blend(limb(point, hip, knee, thigh, calf), limb(point, knee, heel, calf, ankle), 0.8),
    )

    return Math.min(...distances)
  }

  return distanceTo
}

const shoesOf = (legs) => {
  function distanceTo(point) {
    const distances = legs.map(({ foot: [side, up, front] }) =>
      Math.max(ellipsoid(point, [side, up + 0.9, front + 0.9], [1.6, 1.25, 2.6]), up - point[1]),
    )

    return Math.min(...distances)
  }

  return distanceTo
}

const neck = (point) =>
  blend(
    limb(point, [0, BODY.shoulder.y, 0], [0, 19.5, 0.4], 2.5, 2.3),
    ellipsoid(point, [0, 18.1, 1.3], [2.7, 1.5, 2.3]),
    0.8,
  )

function arm([shoulder, elbow, wrist]) {
  const width = BODY.arm

  function distanceTo(point) {
    return blend(
      limb(point, shoulder, elbow, width.upper, width.elbow),
      limb(point, elbow, wrist, width.elbow, width.wrist),
      0.6,
    )
  }

  return distanceTo
}

const hand = ([, , wrist]) => {
  function distanceTo(point) {
    return ellipsoid(point, wrist, [1.55, 1.6, 1.55])
  }

  return distanceTo
}

export function bodyParts({ toLocal, legs, near, far }) {
  const upper = (shape) => {
    function distanceTo(point) {
      return shape(toLocal(point))
    }

    return distanceTo
  }

  return {
    torso: upper(torso),
    neck: upper(neck),
    legs: legsOf(legs),
    shoes: shoesOf(legs),
    nearArm: upper(arm(near)),
    farArm: upper(arm(far)),
    nearHand: upper(hand(near)),
    farHand: upper(hand(far)),
  }
}
