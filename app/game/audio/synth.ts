export interface AudioBus {
  context: AudioContext
  master: GainNode
  echo: GainNode
}

export type Voice = 'triangle' | number

export interface ToneOptions {
  attack?: number
  hold?: number
  slide?: number
  vibrato?: number
  vibratoRate?: number
  vibratoDelay?: number
}

let bus: AudioBus | null = null
let muted = false
const pulseWaves = new Map<number, PeriodicWave>()
const noiseBuffers = new Map<number, AudioBuffer>()

export function initAudio(): void {
  if (bus) {
    void bus.context.resume()
    return
  }
  try {
    const context = new AudioContext()
    const master = context.createGain()
    master.gain.value = 0.5
    const compressor = context.createDynamicsCompressor()
    master.connect(compressor)
    compressor.connect(context.destination)
    bus = { context, master, echo: createEcho(context, master) }
  } catch {
    bus = null
  }
}

export function createEcho(context: AudioContext, output: AudioNode): GainNode {
  const input = context.createGain()
  const delay = context.createDelay(0.5)
  const feedback = context.createGain()
  const damping = context.createBiquadFilter()
  const wet = context.createGain()
  damping.type = 'lowpass'
  damping.frequency.value = 4000
  delay.delayTime.value = 0.11
  feedback.gain.value = 0.22
  wet.gain.value = 0.35
  input.connect(output)
  input.connect(delay)
  delay.connect(damping)
  damping.connect(feedback)
  feedback.connect(delay)
  damping.connect(wet)
  wet.connect(output)
  return input
}

export function getBus(): AudioBus | null {
  return bus
}

export function setMuted(value: boolean): void {
  muted = value
}

export function isMuted(): boolean {
  return muted
}

export function midiToFrequency(note: number): number {
  return 440 * 2 ** ((note - 69) / 12)
}

export function playNow(sound: (start: number) => void): void {
  if (!bus || muted) return
  sound(bus.context.currentTime + 0.01)
}

function pulseWave(context: AudioContext, duty: number): PeriodicWave {
  const cached = pulseWaves.get(duty)
  if (cached) return cached
  const harmonics = 40
  const real = new Float32Array(harmonics)
  const imaginary = new Float32Array(harmonics)
  for (let i = 1; i < harmonics; i++) real[i] = (2 / (i * Math.PI)) * Math.sin(i * Math.PI * duty)
  const wave = context.createPeriodicWave(real, imaginary)
  pulseWaves.set(duty, wave)
  return wave
}

export function tone(voice: Voice, from: number, to: number, start: number, duration: number, volume: number, output?: AudioNode, options: ToneOptions = {}): void {
  if (!bus) return
  const { context } = bus
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  const attack = options.attack ?? 0.003
  if (voice === 'triangle') oscillator.type = 'triangle'
  else oscillator.setPeriodicWave(pulseWave(context, voice))
  oscillator.frequency.setValueAtTime(from, start)
  if (to !== from) oscillator.frequency.exponentialRampToValueAtTime(to, start + (options.slide ?? duration))
  if (options.vibrato) addVibrato(context, oscillator, start, duration, options)
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(volume, start + attack)
  gain.gain.setValueAtTime(volume, start + Math.max(attack, duration * (options.hold ?? 0.6)))
  gain.gain.linearRampToValueAtTime(0, start + duration)
  oscillator.connect(gain)
  gain.connect(output ?? bus.master)
  oscillator.start(start)
  oscillator.stop(start + duration + 0.05)
}

function addVibrato(context: AudioContext, oscillator: OscillatorNode, start: number, duration: number, options: ToneOptions): void {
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

function noiseBuffer(context: AudioContext, hold: number): AudioBuffer {
  const cached = noiseBuffers.get(hold)
  if (cached) return cached
  const buffer = context.createBuffer(1, context.sampleRate, context.sampleRate)
  const data = buffer.getChannelData(0)
  let value = 0
  for (let i = 0; i < data.length; i++) {
    if (i % hold === 0) value = Math.random() < 0.5 ? -1 : 1
    data[i] = value
  }
  noiseBuffers.set(hold, buffer)
  return buffer
}

export function noise(start: number, duration: number, volume: number, coarse = false, output?: AudioNode): void {
  if (!bus) return
  const { context } = bus
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = noiseBuffer(context, coarse ? 18 : 2)
  source.loop = true
  gain.gain.setValueAtTime(volume, start)
  gain.gain.linearRampToValueAtTime(0, start + duration)
  source.connect(gain)
  gain.connect(output ?? bus.master)
  source.start(start, Math.random() * 0.5)
  source.stop(start + duration + 0.02)
}

export function kick(start: number, output?: AudioNode, volume = 0.5): void {
  tone('triangle', 160, 40, start, 0.12, volume, output, { hold: 0.1 })
}

export function clap(start: number, output?: AudioNode, volume = 0.22): void {
  noise(start, 0.02, volume, false, output)
  noise(start + 0.025, 0.09, volume * 0.8, false, output)
}

export function strum(start: number, notes: readonly number[], output?: AudioNode, volume = 0.05, duration = 0.16, voice: Voice = 0.25, spread = 0.012): void {
  notes.forEach((note, i) => {
    const frequency = midiToFrequency(note)
    tone(voice, frequency, frequency, start + i * spread, duration, volume, output)
  })
}

export function organ(start: number, notes: readonly number[], duration: number, output?: AudioNode, volume = 0.045): void {
  notes.forEach((note) => {
    const low = midiToFrequency(note)
    const high = midiToFrequency(note + 12)
    tone(0.5, low, low, start, duration, volume, output, { attack: 0.14, hold: 0.85, vibrato: 1.5, vibratoRate: 5 })
    tone(0.25, high, high, start, duration, volume * 0.4, output, { attack: 0.18, hold: 0.85 })
  })
}
