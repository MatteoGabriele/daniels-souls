import { noise } from '#engine/baker'

export const RAMPS = {
  js: ['#2c1e0c', '#4e3812', '#7a5a1c', '#a88228', '#d0a83c', '#ecd070', '#fbeeb0'],
  css: ['#0e1630', '#1a2a54', '#28447e', '#3c66a8', '#5c8ecc', '#90bce8', '#c8e4fa'],
  html: ['#30100c', '#5a1e14', '#8a3420', '#b85430', '#dc7c4c', '#f4a87c', '#ffd4b4'],
  json: ['#161a1c', '#283032', '#40504e', '#5e726c', '#86988e', '#b0c0b0', '#d8e0d0'],
  card: ['#2a1a14', '#4a3020', '#6b4a2e', '#8c6540', '#ad8455', '#cda878', '#e4c99c'],
  paper: ['#3c3844', '#5e5862', '#8a8288', '#b4aaa2', '#d6ccba', '#ece4d2', '#fffaf0'],
  old: ['#2e2018', '#4e3a2a', '#705842', '#94785a', '#b49a78', '#d0b896', '#e6d4b4'],
  yellowed: ['#3c3428', '#5e523c', '#8c7c5c', '#b8a880', '#d8caa0', '#ece0ba', '#faf2d6'],
  types: ['#101c2c', '#1c3048', '#2e4c6c', '#487094', '#6c98b8', '#a0c4d8', '#d0e6ee'],
  bag: ['#08080e', '#101018', '#1a1a26', '#282a38', '#40445a', '#6c7490', '#a4b0c4'],
  pink: ['#401828', '#6a2c44', '#9a4a64', '#c87088', '#e49cac', '#f4c4cc', '#fce4e6'],
  beige: ['#2c261c', '#4c4436', '#6e6452', '#928670', '#b4a88e', '#d0c6ac', '#e8e0ca'],
}

const grain = (strength) => {
  function bumpAt(x, y, z) {
    const height = noise(x * 0.5, y * 0.5, z * 0.5)

    return (height - 0.5) * strength
  }

  return bumpAt
}

const shift = (ramp, steps) =>
  ramp.map((_, index) => ramp[Math.max(0, Math.min(ramp.length - 1, index + steps))])

const papers = Object.entries(RAMPS).flatMap(([kind, ramp]) => [
  [kind, { ramp, line: ramp[0], shine: kind === 'bag' ? 1 : 0.3, gloss: 14 }],
  [`${kind}Dark`, { ramp: shift(ramp, -1), line: ramp[0] }],
  [`${kind}Light`, { ramp: shift(ramp, 1), line: ramp[1] }],
])

export const BUNDLE_MATERIALS = {
  ...Object.fromEntries(papers),
  ink: { ramp: ['#120c10', '#1e161a', '#2a2024'], line: '#120c10' },
  white: { ramp: ['#7a7270', '#a8a094', '#cfc8b6', '#f6f2e4'], line: '#3a3438' },
  steel: {
    ramp: ['#12141c', '#222632', '#3a404e', '#5a6270', '#848c98', '#b4bac0', '#e0e2e2'],
    line: '#12141c',
    shine: 0.7,
    gloss: 18,
    grain: grain(0.16),
  },
  hole: { ramp: ['#08050a', '#100a10', '#1a1018'], line: '#08050a' },
  tooth: { ramp: ['#4a3c40', '#8a7a74', '#c8b8a0', '#f0e6d0', '#fffaec'], line: '#2a1a1c' },
  eye: {
    ramp: ['#7a2c08', '#b8500c', '#ee8c1c', '#ffc040', '#ffe88c', '#ffffff'],
    shine: 1,
    gloss: 34,
    glow: 0.22,
    isExact: true,
    line: '#2a0e08',
  },
  pupil: { ramp: ['#0a0408', '#1c0c10', '#3a1c18'], line: '#0a0408' },
  cable: {
    ramp: ['#0c1420', '#16283c', '#244460', '#386888', '#5c94b0', '#8cc0d4'],
    line: '#0c1420',
    shine: 0.5,
  },
  red: {
    ramp: ['#2a0a12', '#52121e', '#7c1c2a', '#a02832', '#c84848', '#ec8072'],
    line: '#2a0a12',
    shine: 0.5,
  },
  green: {
    ramp: ['#0a2014', '#123c24', '#1c5e38', '#2c8850', '#56b478', '#98e0a8'],
    line: '#0a2014',
    shine: 0.5,
  },
  plug: { ramp: ['#4a4a54', '#74747e', '#a0a0a6', '#c8c8c8', '#ececec'], line: '#22222a' },
  gold: {
    ramp: ['#4a3410', '#7a5a1c', '#b8892c', '#ecc860', '#fff0a8'],
    line: '#4a3410',
    shine: 0.8,
  },
  screen: { ramp: ['#0c1612', '#14261e', '#1e3a2c'], line: '#0c1612' },
  screenText: { ramp: ['#2c8850', '#56c078', '#a0f0b0'], glow: 0.3, line: '#123c24' },
  tape: {
    ramp: ['#4a3824', '#7a6444', '#a08a62', '#c0aa80', '#d8c69e'],
    line: '#4a3824',
    shine: 0.4,
  },
  lining: { ramp: ['#52121e', '#7c1c2a', '#a02832', '#c84848'], line: '#52121e' },
  stamp: { ramp: ['#24160f', '#38261c', '#4a3224'], line: '#24160f' },
  glove: {
    ramp: ['#4a0a16', '#7a1420', '#a81e28', '#d43432', '#f05a48', '#ff9a80'],
    line: '#22060e',
    shine: 0.7,
    gloss: 14,
  },
  cuff: { ramp: ['#7a6a70', '#a89c9a', '#d0c6b8', '#f0e8d8', '#fffaf0'], line: '#3a2a30' },
}
