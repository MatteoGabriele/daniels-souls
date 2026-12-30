import { BODY } from './body.mjs'

const STRAP = BODY.chest.size[0] * 0.5
const BIB_TOP = BODY.chest.y + 0.6

const PLAIN = {
  nearArm: 'shirt',
  farArm: 'shirt',
  nearHand: 'glove',
  farHand: 'glove',
  legs: 'denim',
  shoes: 'shoe',
}

export function clothOf(part, [side, up, front]) {
  if (PLAIN[part]) {
    return PLAIN[part]
  }

  if (part === 'neck') {
    return up < BODY.shoulder.y + 1.2 ? 'shirt' : 'skin'
  }

  const across = Math.abs(side)
  const isFront = front > 0

  if (isFront && Math.hypot(across - STRAP, up - BIB_TOP) < 0.75) {
    return 'button'
  }

  const isBib = isFront && across < STRAP + 0.7 && up < BIB_TOP
  const isStrap = Math.abs(across - STRAP) < 0.62

  const rise = isFront ? 1.2 : 0

  if (up < BODY.waist + rise || isBib || isStrap) {
    return 'denim'
  }

  return 'shirt'
}
