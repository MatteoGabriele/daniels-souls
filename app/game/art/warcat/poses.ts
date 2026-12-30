import type { Point } from '../../level'

export const GROUND = 51
const PAW_Y = GROUND - 3
const TURN = Math.PI * 2

export interface WarcatPose {
  hip: Point
  shoulder: Point
  head: Point
  jaw: number
  nearFront: Point
  farFront: Point
  nearHind: Point
  farHind: Point
  tail: Point[]
  claws: boolean
  shut: boolean
}

const at = (x: number, y: number): Point => ({ x, y })
const wave = (u: number, offset = 0) => Math.sin((u + offset) * TURN)

const highTail = (hip: Point, sway: number) => [
  at(hip.x - 4, hip.y),
  at(hip.x - 9, hip.y + 2),
  at(hip.x - 13, hip.y - 3 + sway * 0.4),
  at(hip.x - 12 + sway, hip.y - 11),
  at(hip.x - 8 + sway, hip.y - 14),
]

const lowTail = (hip: Point, sway: number) => [
  at(hip.x - 4, hip.y),
  at(hip.x - 9, hip.y + 5),
  at(hip.x - 14, hip.y + 7 + sway),
  at(hip.x - 18, hip.y + 4 + sway * 1.5),
]

const streamingTail = (hip: Point, sway: number) => [
  at(hip.x - 4, hip.y - 1),
  at(hip.x - 10, hip.y - 3 + sway),
  at(hip.x - 17, hip.y - 5 + sway * 2),
]

const floorTail = (hip: Point, sway: number) => [
  at(hip.x - 4, hip.y + 3),
  at(hip.x - 10, PAW_Y + 1),
  at(hip.x - 15, PAW_Y + 1),
  at(hip.x - 19, PAW_Y - 1 - Math.max(0, sway) * 2),
]

function stand(u: number): WarcatPose {
  const breath = wave(u)
  const hip = at(20, 31)

  return {
    hip,
    shoulder: at(44, 29 + breath * 0.6),
    head: at(56, 26 + breath * 0.8),
    jaw: 0.2,
    nearFront: at(44, PAW_Y),
    farFront: at(47, PAW_Y),
    nearHind: at(18, PAW_Y),
    farHind: at(26, PAW_Y),
    tail: highTail(hip, breath * 2),
    claws: false,
    shut: u < 0.05,
  }
}

const roar = (u: number): WarcatPose => ({
  ...stand(0.5),
  head: at(55 + wave(u * 2) * 0.5, 21),
  jaw: 1,
  claws: true,
})

const STANCE_PART = 0.62
export const WALK_REACH = 8

function stride(u: number, offset: number): Point {
  const phase = (u + offset) % 1

  if (phase < STANCE_PART) {
    return at(WALK_REACH - (phase / STANCE_PART) * WALK_REACH * 2, 0)
  }

  const swing = (phase - STANCE_PART) / (1 - STANCE_PART)

  return at(-Math.cos(swing * Math.PI) * WALK_REACH, -Math.sin(swing * Math.PI) * 5)
}

function prowl(u: number): WarcatPose {
  const roll = Math.sin(u * TURN * 2)
  const hip = at(20, 32.5 - roll * 0.9)

  const step = (x: number, offset: number) => {
    const paw = stride(u, offset)

    return at(x + paw.x, PAW_Y + paw.y)
  }

  return {
    hip,
    shoulder: at(44, 32 + roll * 1.3),
    head: at(57 + roll * 0.5, 32 + wave(u * 2, 0.15) * 0.9),
    jaw: 0,
    nearFront: step(44, 0.25),
    farFront: step(47, 0.75),
    nearHind: step(19, 0),
    farHind: step(23, 0.5),
    tail: lowTail(hip, wave(u) * 1.6),
    claws: false,
    shut: false,
  }
}

function gallop(u: number): WarcatPose {
  const reach = Math.cos(u * TURN)
  const flight = Math.max(0, reach) * 5
  const hip = at(21 - reach * 3 + (1 - reach), 30 - flight - Math.max(0, -reach) * 2)
  const shoulder = at(42 + reach * 3, 30 - flight + Math.max(0, -reach) * 2)

  const paw = (x: number, size: number, offset: number, direction: number) => {
    const phase = (u + offset) * TURN

    return at(
      x + Math.cos(phase) * size * direction,
      PAW_Y - flight - Math.max(0, -Math.sin(phase) * direction) * 9,
    )
  }

  return {
    hip,
    shoulder,
    head: at(shoulder.x + 12, shoulder.y - 2 - reach),
    jaw: 0.35,
    nearFront: paw(44, 16, 0, 1),
    farFront: paw(46, 16, 0.08, 1),
    nearHind: paw(21, 15, 0, -1),
    farHind: paw(24, 15, 0.08, -1),
    tail: streamingTail(hip, wave(u) * 2),
    claws: false,
    shut: false,
  }
}

function crouch(u: number): WarcatPose {
  const wiggle = wave(u * 2)
  const hip = at(19 + wiggle, 36)

  return {
    hip,
    shoulder: at(42, 41),
    head: at(54, 39),
    jaw: 0.3,
    nearFront: at(48, PAW_Y),
    farFront: at(52, PAW_Y),
    nearHind: at(20, PAW_Y),
    farHind: at(26, PAW_Y),
    tail: lowTail(hip, -wiggle * 2),
    claws: true,
    shut: false,
  }
}

function leap(u: number): WarcatPose {
  const fall = u * 2 - 1
  const tuck = 1 - Math.abs(fall)
  const hip = at(20 + tuck * 2, 33 - Math.max(0, fall) * 6)
  const shoulder = at(43, 27 + fall * 6)

  return {
    hip,
    shoulder,
    head: at(shoulder.x + 12, shoulder.y - 3 + fall),
    jaw: 0.2,
    nearFront: at(56 - tuck * 6, 39 + fall * 8),
    farFront: at(59 - tuck * 6, 37 + fall * 8),
    nearHind: at(7 + tuck * 15 + Math.max(0, fall) * 14, 47 - tuck * 3),
    farHind: at(11 + tuck * 15 + Math.max(0, fall) * 14, 45 - tuck * 3),
    tail: streamingTail(hip, -fall * 3),
    claws: fall > 0.4,
    shut: false,
  }
}

function pounce(u: number): WarcatPose {
  const swipe = u > 0.5 ? 6 : 0
  const hip = at(21, 33)

  return {
    hip,
    shoulder: at(43, 26),
    head: at(55, 23),
    jaw: 1,
    nearFront: at(62 - swipe / 2, 30 + swipe),
    farFront: at(65 - swipe / 2, 29 + swipe / 2),
    nearHind: at(7, 46),
    farHind: at(11, 43),
    tail: streamingTail(hip, 0),
    claws: true,
    shut: false,
  }
}

function land(): WarcatPose {
  const hip = at(21, 32)

  return {
    hip,
    shoulder: at(43, 39),
    head: at(55, 37),
    jaw: 0.2,
    nearFront: at(50, PAW_Y),
    farFront: at(54, PAW_Y),
    nearHind: at(24, PAW_Y),
    farHind: at(29, PAW_Y),
    tail: highTail(hip, -1),
    claws: true,
    shut: false,
  }
}

function skid(): WarcatPose {
  const hip = at(20, 38)

  return {
    hip,
    shoulder: at(41, 31),
    head: at(52, 28),
    jaw: 0.4,
    nearFront: at(54, PAW_Y),
    farFront: at(58, PAW_Y),
    nearHind: at(28, PAW_Y),
    farHind: at(33, PAW_Y),
    tail: highTail(hip, 1),
    claws: true,
    shut: false,
  }
}

function sit(u: number): WarcatPose {
  const breath = wave(u)
  const hip = at(24, 41)

  return {
    hip,
    shoulder: at(38, 28 + breath * 0.4),
    head: at(47, 19 + breath * 0.6),
    jaw: 0,
    nearFront: at(41, PAW_Y),
    farFront: at(45, PAW_Y),
    nearHind: at(31, PAW_Y),
    farHind: at(35, PAW_Y),
    tail: floorTail(hip, wave(u * 2)),
    claws: false,
    shut: u < 0.07,
  }
}

function groom(u: number): WarcatPose {
  const lick = wave(u)

  return {
    ...sit(0.5),
    head: at(48, 24 + lick * 1.5),
    jaw: 0.3,
    nearFront: at(55, 31 + lick),
    shut: true,
  }
}

function lie(u: number): WarcatPose {
  const breath = wave(u)
  const hip = at(21, 41)

  return {
    hip,
    shoulder: at(42, 39 + breath * 0.4),
    head: at(53, 31 + breath * 0.6),
    jaw: 0,
    nearFront: at(56, PAW_Y),
    farFront: at(60, PAW_Y),
    nearHind: at(28, PAW_Y),
    farHind: at(32, PAW_Y),
    tail: floorTail(hip, wave(u * 2)),
    claws: false,
    shut: u > 0.6,
  }
}

const sleep = (u: number): WarcatPose => ({
  ...lie(u),
  head: at(55, 41 + wave(u) * 0.5),
  shoulder: at(42, 40),
  shut: true,
})

function stretch(u: number): WarcatPose {
  const pull = Math.sin(u * Math.PI)
  const hip = at(20, 32 - pull * 2)

  return {
    hip,
    shoulder: at(41, 36 + pull * 6),
    head: at(53, 33 + pull * 3),
    jaw: pull,
    nearFront: at(48 + pull * 10, PAW_Y),
    farFront: at(51 + pull * 10, PAW_Y),
    nearHind: at(18, PAW_Y),
    farHind: at(24, PAW_Y),
    tail: highTail(hip, pull * 2),
    claws: true,
    shut: true,
  }
}

function butt(u: number): WarcatPose {
  let back = 0
  let drive = 0

  if (u < 0.62) {
    back = Math.sin((u / 0.62) * Math.PI * 0.5)
    drive = -back
  } else {
    drive = Math.cos(((u - 0.62) / 0.38) * Math.PI * 0.5)
  }

  const hip = at(20 + drive * 3, 32 + back)

  return {
    hip,
    shoulder: at(43 + drive * 4, 34),
    head: at(54 + drive * 5, 35 + back * 2),
    jaw: 0,
    nearFront: at(44, PAW_Y),
    farFront: at(48, PAW_Y),
    nearHind: at(17, PAW_Y),
    farHind: at(24, PAW_Y),
    tail: highTail(hip, drive * 2),
    claws: false,
    shut: drive > 0.5,
  }
}

function rear(u: number): WarcatPose {
  const pull = Math.sin(u * Math.PI) * 5
  const hip = at(23, 33)

  return {
    hip,
    shoulder: at(35, 12),
    head: at(45, 5),
    jaw: 0.2,
    nearFront: at(51 - pull, 19 + pull * 0.6),
    farFront: at(53, 14),
    nearHind: at(21, PAW_Y),
    farHind: at(28, PAW_Y),
    tail: floorTail(hip, 0),
    claws: false,
    shut: false,
  }
}

export const MOTIONS = {
  stand: { frames: 12, pose: stand },
  roar: { frames: 4, pose: roar },
  prowl: { frames: 16, pose: prowl },
  gallop: { frames: 12, pose: gallop },
  crouch: { frames: 6, pose: crouch },
  leap: { frames: 7, pose: leap },
  pounce: { frames: 2, pose: pounce },
  land: { frames: 1, pose: land },
  skid: { frames: 1, pose: skid },
  rear: { frames: 4, pose: rear },
  butt: { frames: 12, pose: butt },
  sit: { frames: 14, pose: sit },
  groom: { frames: 8, pose: groom },
  lie: { frames: 14, pose: lie },
  sleep: { frames: 10, pose: sleep },
  stretch: { frames: 8, pose: stretch },
} satisfies Record<string, { frames: number; pose: (u: number) => WarcatPose }>

export type MotionName = keyof typeof MOTIONS
