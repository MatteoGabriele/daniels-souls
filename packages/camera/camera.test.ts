import { describe, expect, it } from 'vite-plus/test'
import { easeCamera, followTarget, rangeOf, shakeOffset } from './index.ts'

const ZONE = { left: 0.3, right: 0.7 }

describe('rangeOf', () => {
  it('keeps the view inside a wide zone', () => {
    expect(rangeOf({ left: 100, right: 1000 }, 320)).toEqual([100, 680])
  })

  it('centers a zone that is smaller than the view', () => {
    expect(rangeOf({ left: 100, right: 300 }, 320)).toEqual([40, 40])
  })
})

describe('followTarget', () => {
  it('stays still while the target is in the free zone', () => {
    expect(followTarget(50, 210, 320, ZONE)).toBe(50)
  })

  it('moves only as far as necessary', () => {
    expect(followTarget(0, 300, 320, ZONE)).toBeCloseTo(76)
    expect(followTarget(200, 210, 320, ZONE)).toBeCloseTo(114)
  })
})

describe('easeCamera', () => {
  it('moves by a share of the way and respects the range', () => {
    expect(easeCamera(0, 500, [0, 100], 0.25)).toBe(25)
  })
})

describe('shakeOffset', () => {
  it('is zero without strength and small with it', () => {
    expect(shakeOffset(0)).toEqual({ x: 0, y: 0 })

    const { x, y } = shakeOffset(4)

    expect(Math.abs(x)).toBeLessThanOrEqual(4)
    expect(Math.abs(y)).toBeLessThanOrEqual(2)
  })
})
