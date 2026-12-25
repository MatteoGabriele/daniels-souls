import { VIEW_WIDTH } from '../../constants'
import type { Space } from './space'

export interface NearSource {
  input: GainNode
  followView: (viewX: number) => void
}

const FADE = 0.2
const MAX_PAN = 0.8

export function createNearSource(space: Space, { x, range, volume, echo }: { x: number; range: number; volume: number; echo: number }): NearSource {
  const { context } = space
  const input = context.createGain()
  const panner = context.createStereoPanner()
  const send = context.createGain()
  input.gain.value = 0
  send.gain.value = echo
  input.connect(panner).connect(space.dry)
  panner.connect(send).connect(space.wet)
  return {
    input,
    followView: (viewX) => {
      const offset = x - viewX - VIEW_WIDTH / 2
      const near = Math.max(0, 1 - Math.abs(offset) / range)
      input.gain.setTargetAtTime(volume * near ** 1.5, context.currentTime, FADE)
      panner.pan.setTargetAtTime(Math.max(-MAX_PAN, Math.min(MAX_PAN, offset / VIEW_WIDTH)), context.currentTime, FADE)
    },
  }
}
