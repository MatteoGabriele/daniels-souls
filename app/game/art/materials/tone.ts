const CLOSE_TONES = [0.96, 0.89, 1.1, 1.03, 1.16]

export interface Surface {
  left: number
  top: number
  width: number
  height: number
}

export function scaleTone(color: string, scale: number): string {
  const channel = (i: number) => Math.min(255, Math.round(parseInt(color.slice(1 + i * 2, 3 + i * 2), 16) * scale))
  return `#${[0, 1, 2].map((i) => channel(i).toString(16).padStart(2, '0')).join('')}`
}

export const closeTone = (color: string, pick: number) => scaleTone(color, CLOSE_TONES[Math.floor(pick * CLOSE_TONES.length)] ?? 1)
