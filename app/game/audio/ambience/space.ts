import { getBus } from '../synth'
import { roomImpulse } from './impulse'

export interface Space {
  context: AudioContext
  output: GainNode
  dry: GainNode
  wet: GainNode
  send: GainNode
  effects: GainNode
  sources: AudioScheduledSourceNode[]
}

export interface SpaceOptions {
  tail: number
  damping: number
  effectsEcho: number
  volume: number
}

const FADE_IN = 1.2

export function createSpace({ tail, damping, effectsEcho, volume }: SpaceOptions): Space | null {
  const bus = getBus()
  if (!bus) return null
  const { context, master } = bus
  const output = context.createGain()
  const dry = context.createGain()
  const wet = context.createGain()
  const hall = context.createConvolver()
  const effectsHall = context.createConvolver()
  const effects = context.createGain()
  const send = context.createGain()
  hall.normalize = false
  hall.buffer = roomImpulse(context, tail, damping)
  effectsHall.normalize = false
  effectsHall.buffer = hall.buffer
  send.gain.value = effectsEcho
  output.gain.setValueAtTime(0, context.currentTime)
  output.gain.linearRampToValueAtTime(volume, context.currentTime + FADE_IN)
  dry.connect(output)
  wet.connect(hall)
  hall.connect(output)
  master.connect(send)
  send.connect(effectsHall).connect(effects).connect(context.destination)
  output.connect(context.destination)
  return { context, output, dry, wet, send, effects, sources: [] }
}

export function closeSpace(space: Space, seconds: number): void {
  const now = space.context.currentTime
  for (const { gain } of [space.output, space.effects]) {
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(gain.value, now)
    gain.linearRampToValueAtTime(0, now + seconds)
  }
  window.setTimeout(() => {
    for (const source of space.sources) source.stop()
    space.output.disconnect()
    space.effects.disconnect()
    getBus()?.master.disconnect(space.send)
  }, seconds * 1000 + 100)
}

export function placeSound(space: Space, far: number, pan: number, seconds: number): GainNode {
  const { context } = space
  const input = context.createGain()
  const panner = context.createStereoPanner()
  const near = context.createGain()
  const away = context.createGain()
  panner.pan.value = pan
  near.gain.value = 1 - far
  away.gain.value = far
  input.connect(panner)
  panner.connect(near).connect(space.dry)
  panner.connect(away).connect(space.wet)
  window.setTimeout(() => input.disconnect(), seconds * 1000)
  return input
}
