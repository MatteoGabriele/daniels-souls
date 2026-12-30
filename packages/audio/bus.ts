import { createEcho } from './echo.ts'

export interface AudioBus {
  context: AudioContext
  master: GainNode
  echo: GainNode
}

const MASTER_VOLUME = 0.5
const START_DELAY = 0.01

let bus: AudioBus | null = null
let muted = false

/** Starts the sound. The browser allows it only after the user presses something. */
export function initAudio(): void {
  if (bus) {
    void bus.context.resume()

    return
  }

  try {
    const context = new AudioContext()
    const master = context.createGain()
    const compressor = context.createDynamicsCompressor()

    master.gain.value = MASTER_VOLUME
    master.connect(compressor)
    compressor.connect(context.destination)
    bus = { context, master, echo: createEcho(context, master) }
  } catch {
    bus = null
  }
}

/** Returns null before `initAudio`, or when the browser has no audio. */
export function getBus(): AudioBus | null {
  return bus
}

export function setMuted(value: boolean): void {
  muted = value
}

export function isMuted(): boolean {
  return muted
}

/** Gives the start time to a sound effect. Does nothing when the sound is off. */
export function playNow(sound: (start: number) => void): void {
  if (!bus || muted) {
    return
  }

  sound(bus.context.currentTime + START_DELAY)
}
