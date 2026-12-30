export function clamp(value: number, min = 0, max = 1): number {
  return Math.max(min, Math.min(max, value))
}

/** Returns the position of a value between two limits, from 0 to 1. */
export function shareBetween(value: number, from: number, to: number): number {
  return clamp((value - from) / (to - from))
}
