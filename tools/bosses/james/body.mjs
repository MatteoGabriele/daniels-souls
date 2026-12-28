import { ball, limb } from '../shapes.mjs'
import { clothFolds, piece } from './piece.mjs'

export function pelvis() {
  return piece([ball([0, 42, -5], [22, 15, 17], 'jeans'), ball([11, 38, -8], [13, 13, 14], 'jeans', 4), ball([-11, 38, -8], [13, 13, 14], 'jeans', 4)], { bumps: clothFolds(0.3, 0.6) })
}

export function torso(lift) {
  return piece([
    ball(lift([0, 58, -13], 0.2), [23, 17, 17], 'shirt'),
    ball(lift([0, 60, 2], 0.3), [20, 14, 14], 'shirt', 8),
    ball(lift([0, 82, -11], 0.6), [28, 22, 19], 'shirt', 10),
    ball(lift([0, 80, 6], 0.8), [24, 24, 20], 'shirt', 8),
    ball(lift([-4, 78, 20], 0.5), [17, 14, 20], 'shirt', 6),
    ball(lift([0, 104, -3]), [27, 18, 16], 'shirt', 10),
    limb(lift([0, 110, 3]), lift([30, 103, 7]), 11, 10, 'shirt', 8),
    limb(lift([0, 110, 3]), lift([-30, 103, 7]), 11, 10, 'shirt', 8),
    ball(lift([13, 99, -14]), [11, 14, 7], 'shirt', 6), ball(lift([-13, 99, -14]), [11, 14, 7], 'shirt', 6),
  ], { bumps: (x, y, z) => (clothFolds(0.3, 2.2)(x, y, z) + clothFolds(0.62, 0.7)(z, y - x * 0.5, x)) * Math.max(0.4, Math.min(1, (112 - y) / 34)) + (Math.abs(x) < 1.6 && z < -10 ? 0.4 : 0) })
}

export function neck(lift) {
  const collar = Array.from({ length: 12 }, (_, i) => {
    const angle = (i / 12) * Math.PI * 2
    const next = ((i + 1) / 12) * Math.PI * 2
    const at = (a) => lift([Math.cos(a) * 13.5, 106.5 + Math.sin(a) * 11, 14 - Math.sin(a) * 4.5])
    return limb(at(angle), at(next), 1.9, 1.9, 'collar')
  })
  return piece([limb(lift([0, 107, 6]), lift([0, 105, 27]), 12, 10.5, 'skin'), ...collar])
}
