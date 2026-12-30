import { ball, limb, part } from '#engine/baker'
import { crate, eyeball, sheet, wad } from './rubbish.mjs'
import { random } from './space.mjs'

const MOUTH = { at: [-19, 43, 25], width: 17, height: 8.4, tongue: 28 }

const toothKind = (index) => {
  if (index % 3 === 1) {
    return 'white'
  }

  if (index % 4 === 2) {
    return 'steel'
  }

  return 'tooth'
}

function teeth(height, side, count) {
  const allTeeth = Array.from({ length: count }, (_, index) => {
    const share = ((index + 0.5) / count) * 2 - 1
    const x = share * MOUTH.width * 0.88
    const gum = side * height * 0.95 * Math.sqrt(1 - share * share * 0.7)
    const long = height * (0.3 + 0.24 * random(index, 7 - side))

    return limb(
      [x, gum, 3],
      [x + (random(index, 3) - 0.5) * 3, gum - side * long, 4.6],
      2.7,
      0.4,
      toothKind(index),
    )
  })

  return allTeeth
}

// The tongue is a long lock file.
function tongue(height, sway) {
  const [x, y, z] = MOUTH.at
  const top = y - height * 0.25
  const bottom = y - MOUTH.tongue
  const long = top - bottom

  return [
    sheet([12, long], [x + 1 + sway * 0.3, (top + bottom) / 2, z + 8], {
      kind: 'yellowed',
      seed: 77,
      bend: 0.6,
      lean: -1.4,
      turn: 0.05 + sway * 0.02,
    }),
    part(
      [
        limb([-6, 0, 0], [6, 0, 0], 2.8, 2.8, 'yellowed'),
        limb([6, 0, 0], [6.6, 0, 0], 1.5, 1.5, 'yellowedDark'),
      ],
      { at: [x - 1 + sway * 0.4, bottom, z + 9 - long * 0.3], bound: [0, 0, 0, 11] },
    ),
  ]
}

export function faceOf({ gape, sway, lid, look }) {
  const height = MOUTH.height + gape

  return [
    crate([11, 12, 10], [-21, 56, 21], { kind: 'old', seed: 52, turn: 0.2 }),
    wad(5.5, [-20, 70, 18], 'yellowed', 11),
    part(
      [
        ball([0, 0, 0], [MOUTH.width, height, 5], 'hole'),
        ...teeth(height, 1, 7),
        ...teeth(height, -1, 6),
      ],
      { at: MOUTH.at, bound: [0, 0, 1, MOUTH.width + 5] },
    ),
    ...tongue(height, sway),
    eyeball([-31, 62, 20], 5.6, { mood: 0.35, lid, look }),
    eyeball([-9, 63, 23], 8.6, { mood: -0.28, lid, look }),
  ]
}
