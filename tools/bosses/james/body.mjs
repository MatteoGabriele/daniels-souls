import { ball, limb } from '#engine/baker'
import { clothFolds, piece } from './piece.mjs'

export function pelvis() {
  return piece(
    [
      ball([0, 42, -5], [22, 15, 17], 'jeans'),
      ball([11, 38, -8], [13, 13, 14], 'jeans', 4),
      ball([-11, 38, -8], [13, 13, 14], 'jeans', 4),
    ],
    { bumps: clothFolds(0.3, 0.6) },
  )
}

const wideFolds = clothFolds(0.3, 2.2)
const smallFolds = clothFolds(0.62, 0.7)

function shirtFolds(x, y, z) {
  const isNavel = Math.abs(x) < 1.6 && z < -10
  const navel = isNavel ? 0.4 : 0

  const folds = wideFolds(x, y, z) + smallFolds(z, y - x * 0.5, x)
  const depth = Math.max(0.4, Math.min(1, (112 - y) / 34))

  return folds * depth + navel
}

export function torso(lift) {
  const shirt = [
    ball(lift([0, 58, -13], 0.2), [23, 17, 17], 'shirt'),
    ball(lift([0, 60, 2], 0.3), [20, 14, 14], 'shirt', 8),
    ball(lift([0, 82, -11], 0.6), [28, 22, 19], 'shirt', 10),
    ball(lift([0, 80, 6], 0.8), [24, 24, 20], 'shirt', 8),
    ball(lift([-4, 78, 20], 0.5), [17, 14, 20], 'shirt', 6),
    ball(lift([0, 104, -3]), [27, 18, 16], 'shirt', 10),
    limb(lift([0, 110, 3]), lift([30, 103, 7]), 11, 10, 'shirt', 8),
    limb(lift([0, 110, 3]), lift([-30, 103, 7]), 11, 10, 'shirt', 8),
    ball(lift([13, 99, -14]), [11, 14, 7], 'shirt', 6),
    ball(lift([-13, 99, -14]), [11, 14, 7], 'shirt', 6),
  ]

  return piece(shirt, { bumps: shirtFolds })
}

export function neck(lift) {
  const collar = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2
    const next = ((i + 1) / 12) * Math.PI * 2

    const at = (a) => {
      const x = Math.cos(a) * 13.5
      const y = 106.5 + Math.sin(a) * 11
      const z = 14 - Math.sin(a) * 4.5

      return lift([x, y, z])
    }

    return limb(at(angle), at(next), 1.9, 1.9, 'collar')
  })

  const throat = limb(lift([0, 107, 6]), lift([0, 105, 27]), 12, 10.5, 'skin')

  return piece([throat, ...collar])
}
