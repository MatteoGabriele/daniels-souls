import { afterEach, beforeEach, describe, expect, it, vi } from 'vite-plus/test'
import { createLoop } from './index.ts'

describe('createLoop', () => {
  let now = 0
  let nextFrame: FrameRequestCallback | null = null

  function runFrame(milliseconds: number): void {
    now += milliseconds
    nextFrame?.(now)
  }

  beforeEach(() => {
    now = 0
    vi.stubGlobal('performance', { now: () => now })

    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      nextFrame = callback

      return 1
    })

    vi.stubGlobal('cancelAnimationFrame', () => {
      nextFrame = null
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('splits a long frame into short updates and renders once', () => {
    const update = vi.fn()
    const render = vi.fn()

    createLoop({ update, render }).start()
    runFrame(40)
    expect(update).toHaveBeenCalledTimes(3)
    expect(render).toHaveBeenCalledExactlyOnceWith(0.04)
  })

  it('limits the time of a very long frame', () => {
    const render = vi.fn()

    createLoop({ update: vi.fn(), render }).start()
    runFrame(5000)
    expect(render).toHaveBeenCalledWith(0.05)
  })

  it('ignores the time before skipTime', () => {
    const render = vi.fn()
    const loop = createLoop({ update: vi.fn(), render })

    loop.start()
    now = 900
    loop.skipTime()
    runFrame(10)
    expect(render).toHaveBeenCalledWith(0.01)
  })

  it('stops', () => {
    const render = vi.fn()
    const loop = createLoop({ update: vi.fn(), render })

    loop.start()
    loop.stop()
    runFrame(16)
    expect(render).not.toHaveBeenCalled()
  })
})
