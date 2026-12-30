import { noise } from '#engine/baker'
import { SHOE_MATERIALS } from '../shoe.mjs'

const grain = (amount, size = 0.5) => {
  function bumpAt(x, y, z) {
    return (noise(x * size, y * size, z * size) - 0.5) * amount
  }

  return bumpAt
}

function strand(across, along, light, dark) {
  const value = noise(across * 1.1 + 40, along * 0.45 + 20, 3)

  if (value > 0.72) {
    return light
  }

  if (value < 0.24) {
    return dark
  }

  return undefined
}

const HAIR_PART = 7.4

function hairStrand(x, y, z) {
  if (y > 11 && Math.abs(x - HAIR_PART) < 0.7) {
    return 'hairDark'
  }

  if (y < 8 || x > HAIR_PART) {
    if (noise(x * 0.5, y * 0.3 + 9, z * 0.9) > 0.55) {
      return 'hairDark'
    }

    return undefined
  }

  return strand(y * 0.95 - x * 0.33 + z * 0.35, x * 0.22, 'hairLight', 'hairDark')
}

export const JAMES_MATERIALS = {
  hairLight: {
    ramp: ['#2c1812', '#4a2c1e', '#6e4629', '#94643a', '#bc8850', '#dcae74'],
    line: '#1a0e0e',
    shine: 0.3,
  },
  hairDark: {
    ramp: ['#120a0a', '#24140f', '#3c2418', '#5a3822', '#7a5030', '#9a6c42'],
    line: '#1a0e0e',
    shine: 0.1,
  },
  beardLight: {
    ramp: ['#2c1a14', '#4a2f22', '#6a452f', '#8c6040', '#a87c54', '#c49a70'],
    line: '#1c100e',
    shine: 0.1,
  },
  beardDark: {
    ramp: ['#140a0a', '#261612', '#3a2218', '#523424', '#6e4a32', '#8a6244'],
    line: '#1c100e',
    shine: 0.05,
  },
  skin: {
    ramp: ['#3e1a1e', '#74403a', '#a8674f', '#d29272', '#efba98', '#ffdcc0'],
    grain: grain(0.06),
    line: '#5a2a28',
    shine: 0,
  },
  blush: {
    ramp: ['#46191e', '#7e413a', '#b46a55', '#d8937a', '#f0b69a', '#ffd9c0'],
    line: '#5a2a28',
    shine: 0,
  },
  hair: {
    ramp: ['#1a0e0e', '#321c16', '#50301f', '#74492c', '#9a683e', '#c49058'],
    grain: grain(0.35, 0.9),
    shine: 0.3,
    swap: hairStrand,
  },
  beard: {
    ramp: ['#1c100e', '#33201a', '#4e3022', '#6c4630', '#8c6040', '#a87c54'],
    grain: grain(0.55, 1),
    shine: 0.12,
    swap: (x, y, z) => strand(x * 1.1 - z * 0.7, y * 0.4, 'beardLight', 'beardDark'),
  },
  shirt: {
    ramp: ['#131a2a', '#24324a', '#385069', '#527189', '#7596aa', '#a0bcc8'],
    grain: grain(0.12, 0.8),
    shine: 0.08,
  },
  sleeve: {
    ramp: ['#131a2a', '#24324a', '#385069', '#527189', '#7596aa', '#a0bcc8'],
    grain: grain(0.12, 0.8),
    shine: 0.08,
  },
  collar: { ramp: ['#0e1420', '#1c2638', '#2c3c52', '#40566c', '#587488'], shine: 0.05 },
  jeans: {
    ramp: ['#12142a', '#232846', '#343e62', '#4a5880', '#6a7aa0', '#94a2c0'],
    grain: grain(0.22, 0.9),
    shine: 0.06,
  },
  cuff: { ramp: ['#1b1f3a', '#2b3354', '#4a5680', '#6c7aa0', '#94a2c0'], shine: 0.05 },
  eye: { ramp: ['#6a5a5e', '#a89a98', '#e0d8d0', '#ffffff'], isExact: true, glow: 0.3 },
  pupil: { ramp: ['#140c10', '#1c1216', '#2a1a1c', '#4a3430'], isExact: true },
  lid: { ramp: ['#5a2a28', '#84503f', '#b87a60', '#d89a7c'], line: '#5a2a28' },
  frame: {
    ramp: ['#08060a', '#100c14', '#1a1620', '#2c2634', '#6a6272'],
    line: '#08060a',
    shine: 0.5,
  },
  mouth: { ramp: ['#200a0e', '#3c1218', '#5c1e24', '#7c3034'], line: '#200a0e' },
  smile: { ramp: ['#5a2a28', '#84503f', '#9a5c4a', '#b87a60'], line: '#5a2a28' },
  lip: { ramp: ['#5a2a2a', '#96503f', '#bc705c', '#dc9080'], line: '#5a2a2a' },
  tooth: { ramp: ['#7c6a5c', '#b8a68e', '#e0d2b8', '#f0e6d0'], line: '#7c6a5c', glow: 0.1 },
  nail: { ramp: ['#84483e', '#c0806a', '#eab49c', '#ffdcc8'], line: '#84483e' },
  ...SHOE_MATERIALS,
  shoe: {
    ...SHOE_MATERIALS.shoe,
    ramp: ['#12121a', '#22232e', '#363844', '#50535e', '#747884', '#a4a8b0'],
    shine: 0.2,
  },
  shoeWhite: { ...SHOE_MATERIALS.shoeWhite, line: '#2c2830' },
  shoeDark: { ramp: ['#0a0a10', '#15161e', '#23252e', '#363844', '#50545e'] },
}
