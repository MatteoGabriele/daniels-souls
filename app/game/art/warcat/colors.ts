import type { Ramp } from './raster'

export const OUTLINE = '#07080e'

export const RAMPS = {
  fur: ['#ffffff', '#e2e3ee', '#a6a9c6', '#6f7296'],
  farFur: ['#a6a9c6', '#8d90b0', '#696c8e', '#4a4c69'],
  ink: ['#5c6280', '#31354a', '#1d2030', '#12141f'],
  green: ['#a4ffd6', '#00d17d', '#008452', '#004a32'],
  gold: ['#fff3ae', '#f4b92f', '#ad701a', '#6b3f10'],
  mouth: ['#c23a52', '#8c1e38', '#5a1026', '#3a0818'],
  nose: ['#ffb3c0', '#f0788e', '#b84a62', '#702a3c'],
} satisfies Record<string, Ramp>
