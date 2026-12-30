import { mix } from '../../vector.mjs'

const FPS = 8
const SECONDS = 7
const SQUEEZES = [1.9, 2.8, 3.7]
const SQUEEZE_TIME = 0.7
const TURN = Math.PI * 2

const NEAR_POLE = [0.6, -1, -0.3]
const FAR_POLE = [-0.1, -1, -0.3]

const CAST = {
  wrist: [33, 74, 70],
  aim: [-0.3, 0.65, 0.7],
  palm: [-1, 0, 0.1],
  pole: NEAR_POLE,
  curl: 0.16,
  spread: 1,
}

const SQUEEZE = { ...CAST, wrist: [30, 76, 71], curl: 0.5, spread: 0.3 }

const CALL = {
  ...CAST,
  wrist: [34, 69, 71],
  aim: [-0.4, 0.45, 0.8],
  palm: [-0.7, 0.7, 0],
  curl: 0.3,
  spread: 0.6,
}

const REST = { ...CAST, wrist: [34, 72, 70], aim: [-0.4, 0.55, 0.75], curl: 0.35, spread: 0.5 }

const CARRY = {
  wrist: [-52, 87, 66],
  aim: [0.1, 0.9, 0.4],
  palm: [1, 0.15, 0],
  pole: FAR_POLE,
  curl: 0.2,
  spread: 0.9,
}

const PRESS = { ...CARRY, wrist: [-48, 88, 66], curl: 0.5, spread: 0.3 }

const SCOOP = {
  ...CARRY,
  wrist: [-46, 76, 71],
  aim: [0, 0.4, 0.9],
  palm: [0.7, 0.7, 0],
  curl: 0.35,
  spread: 0.5,
}

const SEND = { ...CARRY, wrist: [-50, 91, 66], aim: [0.05, 1, 0.3], curl: 0.06, spread: 1 }

const ease = (value) => {
  const share = Math.max(0, Math.min(1, value))

  return share * share * (3 - 2 * share)
}

const between = (from, to, share) => {
  const mixedEntries = Object.entries(from).map(([key, value]) => {
    let mixed

    if (Array.isArray(value)) {
      mixed = mix(value, to[key], share)
    } else {
      mixed = value + (to[key] - value) * share
    }

    return [key, mixed]
  })

  return Object.fromEntries(mixedEntries)
}

const bump = (time, start, length) => {
  if (time > start && time < start + length) {
    return Math.sin(((time - start) / length) * Math.PI)
  }

  return 0
}

const isWithin = (time, start, end) => Number(time > start && time < end)

function squeeze(time) {
  const forces = SQUEEZES.map((start) => bump(time, start, SQUEEZE_TIME))

  return Math.max(...forces)
}

function nearHand(time) {
  const cast = between(CALL, CAST, ease((time - 0.3) / 1.2))

  return between(between(cast, SQUEEZE, squeeze(time)), CALL, ease((time - 5.2) / 1.6))
}

function farHand(time) {
  const lifted = between(between(SCOOP, CARRY, ease(time / 1.5)), PRESS, squeeze(time))
  const sent = between(lifted, SEND, ease((time - 4.4) / 1.1))

  return between(sent, SCOOP, ease((time - 5.7) / 1.2))
}

const MOUTH = [0.2, 1, 0.5, 1.2]

const working = (time) => ({
  near: nearHand(time),
  far: farHand(time),
  breath: Math.sin((time / SECONDS) * TURN * 2) * 0.8,
  talk: 0,
  turn: -0.16 * bump(time, 4.4, 2.2),
  pitch: 0.2 + 0.1 * bump(time, -0.6, 2) - 0.12 * bump(time, 4.4, 2.2),
  blink: isWithin(time, 1.6, 1.75) || isWithin(time, 6.2, 6.35),
})

const speaking = (talk, breath, blink = 0) => ({
  near: REST,
  far: CARRY,
  breath,
  talk,
  blink,
  turn: -0.2,
  pitch: 0.26,
})

const LOOK_FRAMES = 28
const LOOK_BACK = -0.2
const LOOK_HOME = 0.24

function lookingHome(_, index) {
  const share = ease(index / 6) - ease((index - 21) / 6)

  return { ...speaking(0, 0), turn: LOOK_BACK + (LOOK_HOME - LOOK_BACK) * share, pitch: 0.2 }
}

export const JAMES_CLIPS = {
  work: Array.from({ length: SECONDS * FPS }, (_, index) => working(index / FPS)),
  listen: [speaking(0, 0), speaking(0, 0.5), speaking(0, 0.8), speaking(0, 0.5, 1)],
  talk: [speaking(0.2, 0), speaking(1, 0.3), speaking(0.5, 0.5), speaking(1.2, 0.3)],
  workTalk: Array.from({ length: SECONDS * FPS }, (_, index) => ({
    ...working(index / FPS),
    talk: MOUTH[index % MOUTH.length],
  })),
  look: Array.from({ length: LOOK_FRAMES }, lookingHome),
}
