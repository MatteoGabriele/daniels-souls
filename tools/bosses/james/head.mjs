import { ball, limb, noise, part } from '#engine/baker'
import { boundOf } from './piece.mjs'
import { basisOf, BODY, FACING, toWorld } from './skeleton.mjs'
import { add, scale } from '../../vector.mjs'

const HEAD_SIZE = 1.08
const HEAD_TURN = 0.5

const beardCurls = (x, y, z) => -noise(x * 1.1, y * 0.5, z * 1.1) * 0.7

function hairWaves(x, y, z) {
  const wave = Math.sin(y * 1.1 - x * 0.35 + z * 0.3)

  return -Math.abs(wave) * 0.5
}

export function head({ pitch = 0.16, turn = 0, talk = 0, blink = 0 }, at) {
  const facing = basisOf(FACING + HEAD_TURN + turn)
  const [side, , front] = facing
  const c = Math.cos(pitch)
  const s = Math.sin(pitch)
  const up = add(scale([0, 1, 0], c), scale(front, s))
  const ahead = add(scale(front, c), scale([0, 1, 0], -s))
  const place = { basis: [side, up, ahead], at: toWorld(BODY, at) }

  const own = (shapes, options) =>
    part(shapes, { ...place, size: HEAD_SIZE, bound: boundOf(shapes), ...options })

  const both = (make) => {
    const sides = [1, -1]

    return sides.flatMap(make)
  }

  const face = [
    ball([0, 4.6, -2], [12.2, 13, 15.2], 'skin'),
    ball([0, -4, 5], [10.6, 12, 9.6], 'skin', 4),
    ...both((x) => [
      ball([x * 6, -2.9, 11.2], [3.5, 2.6, 3.2], 'blush', 2),
      limb([x * 1.5, 4.6, 12.6], [x * 8, 4.2, 9.6], 1.5, 1.4, 'skin', 2),
    ]),
    limb([0, 2.5, 13.2], [0, -3, 16.8], 1.5, 2.2, 'skin', 1.5),
    ball([0, -3.6, 16.6], [2.5, 2, 2.1], 'blush', 1),
    ...both((x) => ball([x * 2, -4, 15], [1.4, 1.2, 1.5], 'blush', 1)),
  ]

  const ears = both((x) => [
    ball([x * 12.4, -0.5, -1.5], [1.7, 4.4, 3], 'skin'),
    ball([x * 13.6, -0.3, -1], [0.8, 2.6, 1.6], 'blush'),
  ])

  const beard = [
    ball([0, -10.8, 4.6], [10.2, 7, 9.6], 'beard'),
    ball([0, -13.6, 8], [7, 4.4, 6.2], 'beard', 3),
    ...both((x) => [
      limb([x * 11.2, -0.5, 1], [x * 10, -8, 4], 1.3, 2.6, 'beard', 2),
      limb([x * 0.5, -6, 14.6], [x * 6, -6.6, 11.8], 0.9, 0.8, 'beard', 1),
    ]),
  ]

  const open = talk * 0.6

  const arc = (y, z, deep, half, radius, material) => {
    const arcStarts = [-1, -0.5, 0, 0.5]

    const limbs = arcStarts.map((from) => {
      const spotAt = (t) => {
        const sag = deep * (1 - t * t)
        const bend = t * t * 2.6

        return [t * half, y - sag, z - bend]
      }

      return limb(spotAt(from), spotAt(from + 0.5), radius, radius, material)
    })

    return limbs
  }

  const smileCorner = (x) => {
    const from = [x * 5.3, -6.6, 13.2]
    const to = [x * 6.5, -5.4, 12.2]

    return limb(from, to, 0.5, 0.4, 'smile')
  }

  const mouth = [
    ...arc(-7, 14.4, 2.2 + open, 4.9, 1.1 + open * 0.4, 'mouth'),
    ...arc(-7, 15.5, 1.2, 3.5, 0.72, 'tooth'),
    ...arc(-8.6, 14.8, 2.5 + open * 1.6, 3.8, 0.55, 'lip'),
    ...both(smileCorner),
  ]

  const eyes = both((x) => {
    if (blink) {
      return [
        limb([x * 2.6, 1, 13.4], [x * 4.7, 1.7, 13.2], 0.7, 0.7, 'lid'),
        limb([x * 4.7, 1.7, 13.2], [x * 7, 0.8, 11.9], 0.7, 0.7, 'lid'),
      ]
    }

    return [
      ball([x * 4.7, 1.3, 12], [2.6, 1.6, 1.7], 'eye'),
      ball([x * 4.7 - 0.6, 1.2, 13.1], [1.1, 1.3, 0.9], 'pupil'),
      limb([x * 2.4, 2.2, 13.2], [x * 4.7, 3, 13.1], 0.6, 0.6, 'lid'),
      limb([x * 4.7, 3, 13.1], [x * 7.2, 1.9, 11.6], 0.6, 0.6, 'lid'),
      limb([x * 2.8, -0.9, 13.2], [x * 7, -0.5, 11.7], 0.9, 0.9, 'skin'),
    ]
  })

  const brows = both((x) => [
    limb([x * 2.6, 6.8, 13], [x * 5.4, 7.6, 12], 0.55, 0.7, 'hair'),
    limb([x * 5.4, 7.6, 12], [x * 8.8, 6.4, 9.8], 0.7, 0.45, 'hair'),
  ])

  const glasses = both((x) => {
    const lensCorners = [
      [1.5, 4.4, 15.6],
      [9.2, 4.4, 13.4],
      [8.9, -2.2, 13.2],
      [1.9, -2.2, 15.2],
    ]

    const corners = lensCorners.map(([a, b, d]) => [a * x, b, d])

    const lenses = corners.map((from, i) => {
      const frameWidth = i === 0 ? 0.7 : 0.55

      return limb(from, corners[(i + 1) % 4], frameWidth, frameWidth, 'frame')
    })

    return [
      ...lenses,
      limb([x * 8.6, 3.8, 13.6], [x * 12.4, 3, 9], 0.6, 0.5, 'frame'),
      limb([x * 12.4, 3, 9], [x * 13.4, 2.4, -1], 0.5, 0.5, 'frame'),
    ]
  })

  glasses.push(limb([-1.7, 3.2, 15.7], [1.7, 3.2, 15.7], 0.7, 0.7, 'frame'))

  const hair = [
    ball([0, 8, -5], [12.7, 10.4, 13.6], 'hair'),
    ball([0, -0.5, -8.5], [11.9, 10.5, 8.4], 'hair', 3),
    limb([7.5, 15.4, 5], [0, 14.8, 9.4], 2.6, 3.2, 'hair', 3),
    limb([0, 14.8, 9.4], [-7, 11.6, 9.2], 3.2, 2.6, 'hair', 3),
    limb([-7, 11.6, 9.2], [-10.8, 8, 6], 2.6, 1.5, 'hair', 3),
    limb([7, 16.6, 0], [-7.5, 14.4, 2.6], 3, 3.4, 'hair', 4),
    limb([8, 14.4, 4.6], [11.2, 9.4, 2.4], 1.6, 1.2, 'hair', 2),
    limb([11.2, 9.4, 2.4], [11.7, 2.6, 0], 1.2, 0.8, 'hair', 1),
    limb([-10.8, 8, 6], [-11.6, 2.6, 1], 1.4, 0.8, 'hair', 1),
  ]

  return [
    own(face),
    own(ears),
    own(eyes),
    own(mouth),
    own(brows),
    own(glasses),
    own(beard, { bumps: beardCurls }),
    own(hair, { bumps: hairWaves }),
  ]
}
