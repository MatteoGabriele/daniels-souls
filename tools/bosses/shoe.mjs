import { ball, limb, part, slab } from '#engine/baker'

const LENGTH = 7.8
const TOP = 12
const SIZE = 1.14
const YAW = 0.42

export const SHOE_MATERIALS = {
  shoe: {
    ramp: ['#38081a', '#660e22', '#981a28', '#c82a2c', '#e84c3a', '#ff8a68'],
    shine: 0.5,
    gloss: 18,
    swap: shoePanel,
  },
  shoeWhite: {
    ramp: ['#3a3448', '#6c6478', '#a49ca4', '#d6cec8', '#f4eee2', '#ffffff'],
    line: '#4a2430',
  },
  shoeDark: { ramp: ['#1a0812', '#34101c', '#561a26', '#842c34', '#b85048'] },
  shoeSole: { ramp: ['#1c0e10', '#3a2018', '#6a4026', '#94633a', '#b88850'] },
  shoeHole: { ramp: ['#0c0408', '#1c0810', '#2e0e18'] },
}

function shoePanel(x, y) {
  if (y < 0.9) {
    return 'shoeSole'
  }

  if (y < 3) {
    return 'shoeWhite'
  }

  if (y > 11.2 || (x < -5.4 && y < 7) || (x > 5.6 && y < 4.6)) {
    return 'shoeDark'
  }

  if (Math.abs(y - 9) < 0.7 && x < -1) {
    return 'shoeWhite'
  }

  const up = y - 4.4
  const isLace = x + up * 0.75 > 1.1 && x < 4 && x > -1.8 && up > 0

  if (isLace && Math.floor((y - x * 0.7) / 1.05) % 2 === 0) {
    return 'shoeWhite'
  }

  return undefined
}

export function shoe(at, side) {
  return part(
    [
      slab(-4.4, LENGTH - 3.4, 3.5, 3.7, 0, 3, 0.5, 'shoe'),
      ball([-3.6, 4.6, 0], [4.2, 4.4, 3.5], 'shoe', 1.5),
      ball([3.4, 3.4, 0], [4.9, 3, 3.5], 'shoe', 1.5),
      limb([-2.6, 6.4, 0], [3.2, 4.2, 0], 3.1, 2.4, 'shoe', 2),
      slab(-4.3, -3.4, 3.2, 3.2, 3.5, TOP, 0.7, 'shoe', 1.6),
      ball([-3.85, TOP, 0], [2.9, 0.35, 2.5], 'shoeHole'),
    ],
    { at, flip: side, yaw: YAW, size: SIZE, bound: [0, 6, 0, 13] },
  )
}
