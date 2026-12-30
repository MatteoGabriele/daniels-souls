export type ArmPose = 'rest' | 'jab' | 'cross' | 'hook' | 'grip' | 'raise' | 'drink' | 'pull'
export type StrikePhase = 'load' | 'hit' | 'recover'

type Ink = 'K' | 'k' | 's' | 'b'
export type ArmPixel = readonly [col: number, row: number, ink: Ink]
type ArmShape = readonly ArmPixel[]

export interface ArmFrame {
  back: ArmShape
  front: ArmShape
  lean: number
}

const fist = (col: number, row: number, ink: Ink): ArmShape => [
  [col, row, ink],
  [col + 1, row, ink],
  [col, row + 1, ink],
  [col + 1, row + 1, ink],
]

const FRONT = {
  rest: [
    [8, 11, 'K'],
    [8, 12, 'k'],
    [8, 13, 's'],
    [8, 14, 's'],
    [8, 15, 's'],
  ],
  guard: [[8, 11, 'K'], [8, 12, 'k'], [9, 11, 's'], ...fist(9, 9, 's')],
  jab: [
    [8, 11, 'K'],
    [9, 11, 'K'],
    [8, 12, 'k'],
    [9, 12, 'k'],
    [10, 11, 's'],
    ...fist(11, 10, 's'),
  ],
  half: [[8, 11, 'K'], [8, 12, 'k'], [9, 11, 's'], ...fist(10, 10, 's')],
  hookLoad: [[8, 11, 'K'], [8, 12, 'k'], [8, 13, 's'], ...fist(8, 14, 's')],
  hook: [[8, 11, 'K'], [9, 11, 'K'], [9, 12, 'k'], [10, 10, 's'], ...fist(11, 8, 's')],
  raise: [
    [8, 11, 'K'],
    [9, 10, 'k'],
    [10, 9, 's'],
    [10, 8, 's'],
    [10, 7, 's'],
    [10, 6, 's'],
    ...fist(10, 4, 's'),
  ],
  pullHalf: [[8, 11, 'K'], [9, 11, 'k'], [9, 12, 'k'], [10, 10, 's'], ...fist(10, 8, 's')],
  pullLow: [[8, 11, 'K'], [8, 12, 'k'], [9, 13, 's'], ...fist(10, 12, 's')],
} satisfies Record<string, ArmShape>

const BACK = {
  rest: [
    [2, 13, 'b'],
    [2, 14, 'b'],
    [2, 15, 'b'],
  ],
  cross: [[9, 12, 'k'], [10, 12, 'b'], ...fist(11, 11, 'b')],
  half: [[9, 12, 'b'], ...fist(10, 11, 'b')],
} satisfies Record<string, ArmShape>

const STRIKES: Record<'jab' | 'cross' | 'hook' | 'pull', Record<StrikePhase, ArmFrame>> = {
  jab: {
    load: { back: BACK.rest, front: FRONT.guard, lean: 0 },
    hit: { back: BACK.rest, front: FRONT.jab, lean: 1 },
    recover: { back: BACK.rest, front: FRONT.half, lean: 0 },
  },
  cross: {
    load: { back: BACK.rest, front: FRONT.guard, lean: -1 },
    hit: { back: BACK.cross, front: FRONT.guard, lean: 1 },
    recover: { back: BACK.half, front: FRONT.guard, lean: 0 },
  },
  hook: {
    load: { back: BACK.rest, front: FRONT.hookLoad, lean: -1 },
    hit: { back: BACK.rest, front: FRONT.hook, lean: 1 },
    recover: { back: BACK.rest, front: FRONT.guard, lean: 0 },
  },
  pull: {
    load: { back: BACK.rest, front: FRONT.raise, lean: 0 },
    hit: { back: BACK.rest, front: FRONT.pullHalf, lean: 0 },
    recover: { back: BACK.rest, front: FRONT.pullLow, lean: 0 },
  },
}

export function armFrame(arm: ArmPose, phase: StrikePhase): ArmFrame {
  if (arm === 'jab' || arm === 'cross' || arm === 'hook' || arm === 'pull') {
    return STRIKES[arm][phase]
  }

  if (arm === 'raise') {
    return { back: BACK.rest, front: FRONT.raise, lean: 0 }
  }

  if (arm === 'drink') {
    return { back: BACK.rest, front: [], lean: 0 }
  }

  if (arm === 'grip') {
    return { back: [], front: [], lean: 0 }
  }

  return { back: BACK.rest, front: FRONT.rest, lean: 0 }
}
