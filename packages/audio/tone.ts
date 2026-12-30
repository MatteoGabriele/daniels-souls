import { getBus } from './bus.ts'

/** A triangle wave, or a pulse wave with the given duty from 0 to 1. */
export type Voice = 'triangle' | number

export interface ToneOptions {
  /** The time to full volume, in seconds. */
  attack?: number
  /** The share of the tone that has full volume. */
  hold?: number
  /** The time from the first to the last frequency, in seconds. */
  slide?: number
  /** The depth of the vibrato, in hertz. */
  vibrato?: number
  vibratoRate?: number
  vibratoDelay?: number
}

const HARMONICS = 40
const pulseWaves = new Map<number, PeriodicWave>()

export function midiToFrequency(note: number): number {
  return 440 * 2 ** ((note - 69) / 12)
}

function pulseWave(context: AudioContext, duty: number): PeriodicWave {
  const cached = pulseWaves.get(duty)

  if (cached) {
    return cached
  }

  const real = new Float32Array(HARMONICS)
  const imaginary = new Float32Array(HARMONICS)

  for (let i = 1; i < HARMONICS; i++) {
    real[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty)
  }

  const wave = context.createPeriodicWave(real, imaginary)

  pulseWaves.set(duty, wave)

  return wave
}

/** Plays a tone that goes from one frequency to another. The default output is the master bus. */
export function tone(
  voice: Voice,
  from: number,
  to: number,
  start: number,
  duration: number,
  volume: number,
  output?: AudioNode,
  options: ToneOptions = {},
): void {
  const bus = getBus()

  if (!bus) {
    return
  }

  const { context } = bus
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const attack = options.attack ?? 0.003

  if (voice === 'triangle') {
    oscillator.type = 'triangle'
  } else {
    oscillator.setPeriodicWave(pulseWave(context, voice))
  }

  oscillator.frequency.setValueAtTime(from, start)

  if (to !== from) {
    oscillator.frequency.exponentialRampToValueAtTime(to, start + (options.slide ?? duration))
  }

  if (options.vibrato) {
    addVibrato(context, oscillator, start, duration, options)
  }

  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  gain.gain.setValueAtTime(volume, start + Math.max(attack, duration * (options.hold ?? 0.6)))
  gain.gain.linearRampToValueAtTime(0, start + duration)
  oscillator.connect(gain)
  gain.connect(output ?? bus.master)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.05)
}

function addVibrato(
  context: AudioContext,
  oscillator: OscillatorNode,
  start: number,
  duration: number,
  options: ToneOptions,
): void {
  const lfo = context.createOscillator()
  const depth = context.createGain()

  lfo.type = 'triangle'
  lfo.frequency.value = options.vibratoRate ?? 7
  depth.gain.value = options.vibrato ?? 0
  lfo.connect(depth)
  depth.connect(oscillator.frequency)
  lfo.start(start + (options.vibratoDelay ?? 0))
  lfo.stop(start + duration + 0.05)
}
