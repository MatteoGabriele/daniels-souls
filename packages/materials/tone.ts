import { mixColor, scaleColor } from '../pixel/index.ts'

const CLOSE_TONES = [0.96, 0.89, 1.1, 1.03, 1.16]
const WARM_LIGHT = '#fff0d0'
const DEEP_SHADOW = '#140c18'

export interface Surface {
  left: number
  top: number
  width: number
  height: number
}

/** Returns a tone near the color. The pick is a number from 0 to 1. */
export function closeTone(color: string, pick: number): string {
  return scaleColor(color, CLOSE_TONES[Math.floor(pick * CLOSE_TONES.length)] ?? 1)
}

/** Mixes the color with a warm light. */
export function lighter(color: string, share = 0.25): string {
  return mixColor(color, WARM_LIGHT, share)
}

/** Mixes the color with a deep shadow. */
export function darker(color: string, share = 0.35): string {
  return mixColor(color, DEEP_SHADOW, share)
}
