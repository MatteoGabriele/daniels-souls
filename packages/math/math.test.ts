import { describe, expect, it } from 'vite-plus/test'
import {
  clamp,
  easeInOut,
  easeOut,
  lerp,
  noise,
  randomBetween,
  seededRandom,
  shareBetween,
  smoothStep,
} from './index.ts'

describe('clamp', () => {
  it('keeps a value between 0 and 1 by default', () => {
    const values = [-2, 0.4, 7]

    const clamped = values.map((value) => clamp(value))

    expect(clamped).toEqual([0, 0.4, 1])
  })

  it('uses the given limits', () => {
    expect(clamp(20, 5, 10)).toBe(10)
  })
})

describe('seededRandom', () => {
  it('repeats the same numbers for the same seed', () => {
    const first = seededRandom(4)
    const second = seededRandom(4)

    expect(first()).toBe(second())
    expect(first()).toBe(second())
  })
})

describe('noise', () => {
  it('gives one stable number from 0 to 1 for each seed', () => {
    const seeds = [-3, 0, 1, 99.5]

    for (const seed of seeds) {
      expect(noise(seed)).toBe(noise(seed))
      expect(noise(seed)).toBeGreaterThanOrEqual(0)
      expect(noise(seed)).toBeLessThan(1)
    }
  })
})

describe('shareBetween', () => {
  it('gives the position between two limits and stops at the ends', () => {
    expect(shareBetween(15, 10, 20)).toBe(0.5)
    expect(shareBetween(4, 10, 20)).toBe(0)
    expect(shareBetween(30, 10, 20)).toBe(1)
  })
})

describe('easing', () => {
  it('finds the number at a share of the way', () => {
    expect(lerp(10, 20, 0.25)).toBe(12.5)
  })

  it('keeps the start and the end', () => {
    const curves = [easeInOut, easeOut, smoothStep]

    for (const curve of curves) {
      expect(curve(0)).toBe(0)
      expect(curve(1)).toBe(1)
    }
  })

  it('moves slowly at the correct end', () => {
    expect(easeInOut(0.25)).toBeLessThan(0.25)
    expect(easeInOut(0.75)).toBeGreaterThan(0.75)
    expect(easeOut(0.25)).toBeGreaterThan(0.25)
  })

  it('limits the value only in the smooth step', () => {
    expect(smoothStep(-3)).toBe(0)
    expect(smoothStep(3)).toBe(1)
  })
})

describe('randomBetween', () => {
  it('stays between its limits', () => {
    for (let i = 0; i < 50; i++) {
      const value = randomBetween(4, 6)

      expect(value).toBeGreaterThanOrEqual(4)
      expect(value).toBeLessThan(6)
    }
  })
})
