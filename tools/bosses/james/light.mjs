import { BOSS_STYLE } from '../style.mjs'

export const JAMES_LAMP = {
  at: [-58, 124, 88],
  reach: 205,
  ambient: 0.5,
  direct: 0.72,
  fill: 0.2,
  dusk: { from: -4, to: 34, share: 0.68 },
}

export const JAMES_STYLE = { ...BOSS_STYLE, tones: 6, texture: 0.85, rim: 0.7 }
