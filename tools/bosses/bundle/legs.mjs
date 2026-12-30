import { ball, limb, part } from '#engine/baker'
import { box, crate } from './rubbish.mjs'
import { cable } from './wires.mjs'

export const FEET = { boxes: -26, cables: 30, poster: 1, lamp: 46 }

function boxLeg([x, y], hipAt) {
  const top = hipAt([-23, 34, 8])
  const lean = Math.atan2(x - top[0], 34) * 0.7
  const rise = (share) => y + 5.2 + (top[1] - 14.2 - y) * share
  const across = (share) => x + (top[0] - x) * share

  return [
    crate([15, 10, 14], [x, y + 5.2, 10], { kind: 'card', seed: 31, dents: 1 }),
    crate([12, 11, 12], [across(0.42) + 1, rise(0.5), 9], {
      kind: 'js',
      seed: 33,
      turn: 0.1 + lean,
      dents: 2,
    }),
    crate([13, 10, 12], [across(0.8), rise(1), 8], {
      kind: 'old',
      seed: 35,
      turn: -0.12 + lean,
      dents: 2,
    }),
  ]
}

function cableLeg([x, y], hipAt) {
  const plug = [
    box([x, y + 3, 11], [10, 5.6, 9], 'plug', 0.8),
    box([x, y + 0.9, 11], [8, 1.6, 7], 'gold', 0.2),
  ]

  const materials = ['cable', 'red', 'green', 'cable']

  const cables = materials.map((material, index) => {
    const path = [
      hipAt([24 + index * 2, 36, 4 + index * 3]),
      [x + 4 - index * 3, y * 0.6 + 24, 8 + index * 2],
      [x - 5 + index * 3, y + 13, 6 + index * 3],
      [x + 1 - index, y + 5, 10],
    ]

    return cable(path, { material, extra: index ? [] : plug })
  })

  return cables
}

function lampLeg([x, y], hipAt) {
  const hip = hipAt([36, 40, -6])
  const knee = [Math.max(x, hip[0]) + 6, y * 0.5 + 22, -4]

  return part(
    [
      limb(hip, knee, 2.4, 2.4, 'steel'),
      ball(knee, [3.4, 3.4, 3.4], 'gold'),
      limb(knee, [x, y + 4, -2], 2.2, 2.2, 'steel'),
      box([x, y + 2, -2], [15, 3.8, 13], 'steel', 1),
    ],
    { bound: [(hip[0] + x) / 2, 20 + y / 2, -4, 34] },
  )
}

function posterLeg([x, y], hipAt) {
  const hip = hipAt([-4, 34, -8])
  const foot = [x, y + 2.9, -6]
  const middle = hip.map((value, axis) => (value + foot[axis]) / 2)

  return part(
    [
      limb(hip, foot, 4.4, 2.8, 'yellowed'),
      limb([middle[0] - 2.6, middle[1], -6], [middle[0] + 2.6, middle[1], -6], 4.6, 4.6, 'lining'),
    ],
    { bound: [...middle, 26] },
  )
}

export function legsOf({ boxes = [0, 0], cables = [0, 0], poster = [0, 0], lamp = [0, 0] }, hipAt) {
  const foot = (name, [x, y]) => [FEET[name] + x, y]

  return [
    ...boxLeg(foot('boxes', boxes), hipAt),
    ...cableLeg(foot('cables', cables), hipAt),
    lampLeg(foot('lamp', lamp), hipAt),
    posterLeg(foot('poster', poster), hipAt),
  ]
}
