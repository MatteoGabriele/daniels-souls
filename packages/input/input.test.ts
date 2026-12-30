import { describe, expect, it } from 'vite-plus/test'
import { axis, createDoubleTap } from './index.ts'

describe('axis', () => {
  it('gives the direction of the held actions', () => {
    expect(axis(new Set(['left']), 'left', 'right')).toBe(-1)
    expect(axis(new Set(['right']), 'left', 'right')).toBe(1)
    expect(axis(new Set(['left', 'right']), 'left', 'right')).toBe(0)
  })
})

describe('createDoubleTap', () => {
  it('finds two quick taps of one action', () => {
    const isDoubleTap = createDoubleTap<string>()

    expect([isDoubleTap('left', 0), isDoubleTap('left', 0.1)]).toEqual([false, true])
  })

  it('ignores slow taps, mixed taps and a third tap', () => {
    const isDoubleTap = createDoubleTap<string>()

    const taps = [
      ['left', 0],
      ['left', 0.5],
      ['right', 0.6],
      ['right', 0.7],
      ['right', 0.8],
    ] as const

    const results = taps.map(([action, time]) => isDoubleTap(action, time))

    expect(results).toEqual([false, false, false, true, false])
  })
})
