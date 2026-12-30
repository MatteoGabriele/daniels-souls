import { describe, expect, it } from 'vite-plus/test'
import { clamp, noise, seededRandom } from './index.ts'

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
