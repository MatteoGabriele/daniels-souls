import { clamp } from '#engine/math'

const TONES = [
  '#11151b',
  '#1d242b',
  '#2b343c',
  '#3d4850',
  '#535f67',
  '#707e86',
  '#96a4a9',
  '#bcc8ca',
]

const LIGHT_SIDE = -0.45

export const tin = (tone: number) =>
  TONES[clamp(Math.round(tone), 0, TONES.length - 1)] ?? '#11151b'

export function cylinderTone(across: number): number {
  const away = Math.abs(across - LIGHT_SIDE)
  const bounce = across > 0.9 ? 0.8 : 0

  return 5.4 - away * 3.1 + bounce
}
