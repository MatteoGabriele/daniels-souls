import { getBus } from './bus.ts'
import { roomImpulse } from './impulse.ts'

/** The sound of a room, with its reverb. */
export interface Space {
  context: AudioContext
  level: GainNode
  output: GainNode
  dry: GainNode
  wet: GainNode
  send: GainNode
  effects: GainNode
  sources: AudioScheduledSourceNode[]
}

export interface SpaceOptions {
  /** The length of the reverb, in seconds. */
  tail: number
  damping: number
  effectsEcho: number
  volume: number
}

const FADE_IN = 1.2
const LEVEL_FADE = 0.2

export function createSpace({ tail, damping, effectsEcho, volume }: SpaceOptions): Space | null {
  const bus = getBus()

  if (!bus) {
    return null
  }

  const { context, master } = bus
  const level = context.createGain()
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
  level.gain.value = 0
  level.connect(context.destination)
  output.gain.setValueAtTime(0, context.currentTime)
  output.gain.linearRampToValueAtTime(volume, context.currentTime + FADE_IN)
  dry.connect(output)
  wet.connect(hall)
  hall.connect(output)
  master.connect(send)
  send.connect(effectsHall).connect(effects).connect(level)
  output.connect(level)

  return { context, level, output, dry, wet, send, effects, sources: [] }
}

export function setSpaceLevel({ context, level }: Space, value: number): void {
  level.gain.setTargetAtTime(value, context.currentTime, LEVEL_FADE)
}

export function closeSpace(space: Space, seconds: number): void {
  const now = space.context.currentTime

  const outputs = [space.output, space.effects]

  for (const { gain } of outputs) {
    gain.cancelScheduledValues(now)
    gain.setValueAtTime(gain.value, now)
    gain.linearRampToValueAtTime(0, now + seconds)
  }

  window.setTimeout(
    () => {
      for (const source of space.sources) {
        source.stop()
      }

      space.output.disconnect()
      space.effects.disconnect()
      getBus()?.master.disconnect(space.send)
    },
    seconds * 1000 + 100,
  )
}

/** Creates an input for a sound in the room. Far is a share from 0 to 1 and pan goes from -1 to 1. */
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
