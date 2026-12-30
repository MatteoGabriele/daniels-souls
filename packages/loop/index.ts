import { clamp } from '../math/index.ts'

export interface LoopOptions {
  /** Moves the game forward. One frame can call it more than once. */
  update: (seconds: number) => void
  /** Draws the game. Each frame calls it once, after the updates. */
  render: (seconds: number) => void
  /** The longest time that one frame can move the game, in seconds. */
  maxFrameTime?: number
  /** The longest time that one update can move the game, in seconds. */
  maxStepTime?: number
}

export interface Loop {
  start: () => void
  stop: () => void
  /** Forgets the time since the last frame, for example after a pause. */
  skipTime: () => void
}

export function createLoop({
  update,
  render,
  maxFrameTime = 0.05,
  maxStepTime = 1 / 60,
}: LoopOptions): Loop {
  let lastTime = performance.now()
  let frameId = 0

  const skipTime = (): void => {
    lastTime = performance.now()
  }

  const frame = (now: number): void => {
    const seconds = clamp((now - lastTime) / 1000, 0, maxFrameTime)
    const steps = Math.ceil(seconds / maxStepTime)

    lastTime = now

    for (let step = 0; step < steps; step++) {
      update(seconds / steps)
    }

    render(seconds)
    frameId = requestAnimationFrame(frame)
  }

  function start(): void {
    cancelAnimationFrame(frameId)
    skipTime()
    frameId = requestAnimationFrame(frame)
  }

  function stop(): void {
    cancelAnimationFrame(frameId)
  }

  return {
    start,
    stop,
    skipTime,
  }
}
