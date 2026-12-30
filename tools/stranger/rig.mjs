import { toBody } from './vector.mjs'
import { add, cross, mix, scale, subtract, unit } from '../vector.mjs'

const PIVOT = [0, 8.6, 0]
const HIP = { half: 2.5, up: 8 }
const FOOT_HALF = 2.9
const ANKLE = 1.8
const SHOULDER = [6.3, 16.2, -0.4]
const BONES = { thigh: 3.5, calf: 2.95, upperArm: 4.3, forearm: 4.2 }
const HANDS = { near: [7.6, 9, 1.4], far: [-7.4, 9, 1.8] }
const ELBOW_HINT = [1, -0.5, -0.35]

const CROUCH = {
  drop: 3.5,
  back: 2.6,
  lean: 0.36,
  stance: 1.9,
  footForward: 2.2,
  kneesOut: 0.9,
  tuck: 2,
}

const WALK = { reach: 1.9, lift: 1.5, sway: 0.07, bob: 0.35, swing: 1.3 }
const FORWARD = unit(toBody([-1, 0, 0]))

export const WALK_FRAMES = 8
export const STEP_LENGTH = (WALK.reach * 4) / WALK_FRAMES

function bend(start, goal, upper, lower, hint) {
  const longest = (upper + lower) * 0.995
  const way = unit(subtract(goal, start))
  const distance = Math.min(longest, Math.hypot(...subtract(goal, start)))
  const squares = upper ** 2 - lower ** 2 + distance ** 2
  const along = squares / (2 * distance)
  const aside = unit(cross(cross(way, hint), way))

  const middle = add(
    add(start, scale(way, along)),
    scale(aside, Math.sqrt(Math.max(0, upper ** 2 - along ** 2))),
  )

  return [start, middle, add(start, scale(way, distance))]
}

function placeUpperBody(crouch, step) {
  const angle = (step ?? 0) * 2 * Math.PI
  const isWalking = step !== null
  const lean = CROUCH.lean * crouch
  const roll = isWalking ? WALK.sway * Math.sin(angle) : 0
  const bob = isWalking ? WALK.bob * Math.abs(Math.cos(angle)) - 0.2 : 0
  const move = [0, bob - CROUCH.drop * crouch, -CROUCH.back * crouch]

  const toWorld = (point) => {
    const [x, y, z] = subtract(point, PIVOT)
    const up = y * Math.cos(lean) - z * Math.sin(lean)
    const front = z * Math.cos(lean) + y * Math.sin(lean)

    const rolledX = x * Math.cos(roll) + up * Math.sin(roll)
    const rolledUp = up * Math.cos(roll) - x * Math.sin(roll)
    const turned = add([rolledX, rolledUp, front], PIVOT)

    return add(turned, move)
  }

  const toLocal = (point) => {
    const [x, y, z] = subtract(subtract(point, PIVOT), move)
    const up = y * Math.cos(roll) + x * Math.sin(roll)

    return add(
      [
        x * Math.cos(roll) - y * Math.sin(roll),
        up * Math.cos(lean) + z * Math.sin(lean),
        z * Math.cos(lean) - up * Math.sin(lean),
      ],
      PIVOT,
    )
  }

  return { toWorld, toLocal }
}

function footStep(step, side) {
  if (step === null) {
    return [0, 0, 0]
  }

  const delay = side > 0 ? 0.5 : 0
  const phase = (step + delay) % 1
  const isPlanted = phase < 0.5
  let along

  if (isPlanted) {
    along = 1 - phase * 4
  } else {
    along = phase * 4 - 3
  }

  let lift

  if (isPlanted) {
    lift = 0
  } else {
    lift = Math.sin((phase - 0.5) * 2 * Math.PI) * WALK.lift
  }

  return add(scale(FORWARD, along * WALK.reach), [0, lift, 0])
}

function placeLeg(side, crouch, step, toWorld) {
  const foot = add(
    [side * (FOOT_HALF + CROUCH.stance * crouch), 0, CROUCH.footForward * crouch],
    footStep(step, side),
  )

  const hip = toWorld([side * HIP.half, HIP.up, 0])

  return {
    foot,
    joints: bend(hip, add(foot, [0, ANKLE, 0]), BONES.thigh, BONES.calf, [
      side * (0.25 + CROUCH.kneesOut * crouch),
      0.3,
      1,
    ]),
  }
}

export function makePose({ crouch = 0, step = null } = {}) {
  const { toWorld, toLocal } = placeUpperBody(crouch, step)

  const legs = {
    far: placeLeg(-1, crouch, step, toWorld),
    near: placeLeg(1, crouch, step, toWorld),
  }

  let swing

  if (step === null) {
    swing = 0
  } else {
    swing = WALK.swing * Math.sin(step * 2 * Math.PI)
  }

  const placeArm = (side, rest, leg) => {
    const onKnee = toLocal(add(leg.joints[1], [side * 0.6, 2.2, 0.6]))
    const wrist = mix(add(rest, [0, 0, swing * side]), onKnee, crouch)

    return bend(
      [side * SHOULDER[0], SHOULDER[1], SHOULDER[2]],
      wrist,
      BONES.upperArm,
      BONES.forearm,
      [side * ELBOW_HINT[0], ELBOW_HINT[1], ELBOW_HINT[2]],
    )
  }

  return {
    toWorld,
    toLocal,
    legs: [legs.far, legs.near],
    near: placeArm(1, HANDS.near, legs.near),
    far: placeArm(-1, HANDS.far, legs.far),
    headTuck: CROUCH.tuck * crouch,
  }
}
