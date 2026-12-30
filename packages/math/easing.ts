import { clamp } from './clamp.ts'

/** Returns the number at a share of the way between two numbers. */
export function lerp(from: number, to: number, share: number): number {
  return from + (to - from) * share
}

/** Starts slowly and stops slowly. The share goes from 0 to 1. */
export function easeInOut(share: number): number {
  return share * share * (3 - 2 * share)
}

/** Does the same as `easeInOut`, but it first limits the value to 0 and 1. */
export function smoothStep(value: number): number {
  return easeInOut(clamp(value))
}

/** Starts fast and stops slowly. The share goes from 0 to 1. */
export function easeOut(share: number): number {
  return 1 - (1 - share) ** 3
}
