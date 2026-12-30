import { ball, limb, part } from '#engine/baker'
import { box, crate } from './rubbish.mjs'
import { spring } from './wires.mjs'

const TORN = [
  limb([-13, 5, 3], [-18, 11, 5], 3, 0.6, 'lining'),
  limb([-13, -5, 3], [-18, -9, 5], 3, 0.6, 'lining'),
  box([-13, 11, 0], [1.6, 8, 13], 'card', 0.3),
  box([-13.5, 0, 0], [1.6, 13, 12], 'lining', 0.4),
]

export const hookBox = (at, turn, isTorn = false) =>
  crate([25, 17, 15], at, {
    kind: 'card',
    text: ['LEFT', 'HOOK'],
    ink: 'stamp',
    seed: 40,
    hasTape: false,
    dents: 0,
    turn,
    reach: 8,
    extra: isTorn ? TORN : [],
  })

const glove = (at, turn) =>
  part(
    [
      ball([0, 1, 0], [10, 8.6, 8.6], 'glove'),
      ball([-5, 0, 0.6], [7.4, 8, 8], 'glove', 2),
      limb([2, 6.4, 6], [-6, 6.6, 7], 3.6, 3.4, 'glove', 0.6),
      limb([7, 0, 0], [15, 0, 0], 6, 7, 'cuff', 1),
      limb([8, 0, 0], [8.6, 0, 0], 6.9, 6.9, 'gold'),
      limb([10, 2, 6.4], [14, -2, 6.8], 0.8, 0.8, 'stamp'),
    ],
    { at, turn, bound: [2, 1, 0, 20] },
  )

export function flyingGlove([x, y], turn, reach) {
  const ahead = (distance) => {
    const aheadX = x - distance * Math.cos(turn)
    const aheadY = y - distance * Math.sin(turn)

    return [aheadX, aheadY, 20]
  }

  const springEnd = ahead(5 + 30 * reach)
  const springTurns = 2 + Math.round(reach * 4)

  return [spring(ahead(11), springEnd, springTurns), glove(ahead(14 + 31 * reach), turn)]
}
