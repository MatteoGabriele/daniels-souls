import { clamp } from '#engine/math'
import type { Space } from '#engine/audio'
import { viewport } from '../../viewport'

export interface NearSource {
  input: GainNode
  followView: (viewX: number) => void
}

const FADE = 0.2
const MAX_PAN = 0.8

export function createNearSource(
  space: Space,
  { x, range, volume, echo }: { x: number; range: number; volume: number; echo: number },
): NearSource {
  const { context } = space
  const input = context.createGain()
  const panner = context.createStereoPanner()
  const send = context.createGain()

  input.gain.value = 0
  send.gain.value = echo
  input.connect(panner).connect(space.dry)
  panner.connect(send).connect(space.wet)

  function followView(viewX: number): void {
    const offset = x - viewX - viewport.width / 2
    const near = Math.max(0, 1 - Math.abs(offset) / range)

    input.gain.setTargetAtTime(volume * near ** 1.5, context.currentTime, FADE)

    panner.pan.setTargetAtTime(
      clamp(offset / viewport.width, -MAX_PAN, MAX_PAN),
      context.currentTime,
      FADE,
    )
  }

  return {
    input,
    followView,
  }
}
