import { createEcho } from './echo.ts'
import { createHall } from './hall.ts'

const RELEASE_TIME = 0.25

export interface MusicBus {
  input: GainNode
  echo: GainNode
  hall: GainNode
}

export function createMusicBus(
  context: AudioContext,
  destination: AudioNode,
  volume: number,
): MusicBus {
  const input = context.createGain()

  input.gain.value = volume
  input.connect(destination)

  return { input, echo: createEcho(context, input), hall: createHall(context, input) }
}

/** Fades the bus out and then disconnects it. */
export function releaseMusicBus(context: AudioContext, bus: MusicBus): void {
  const now = context.currentTime

  bus.input.gain.cancelScheduledValues(now)
  bus.input.gain.setValueAtTime(bus.input.gain.value, now)
  bus.input.gain.linearRampToValueAtTime(0, now + RELEASE_TIME)
  window.setTimeout(() => bus.input.disconnect(), RELEASE_TIME * 1000 + 100)
}
