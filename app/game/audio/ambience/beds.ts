import { midiToFrequency, noiseLoop, type Space } from '#engine/audio'

export type Bed = (space: Space) => void

export function sway(space: Space, target: AudioParam, rate: number, depth: number): void {
  const lfo = space.context.createOscillator()
  const amount = space.context.createGain()

  lfo.frequency.value = rate
  amount.gain.value = depth
  lfo.connect(amount).connect(target)
  lfo.start()
  space.sources.push(lfo)
}

export const air = (
  frequency: number,
  width: number,
  volume: number,
  rate = 0.07,
  depth = 0.5,
): Bed => {
  function startBed(space: Space): void {
    const { context } = space
    const source = context.createBufferSource()
    const filter = context.createBiquadFilter()
    const gain = context.createGain()

    source.buffer = noiseLoop(context)
    source.loop = true
    filter.type = 'bandpass'
    filter.frequency.value = frequency
    filter.Q.value = width
    gain.gain.value = volume
    source.connect(filter).connect(gain).connect(space.dry)
    sway(space, gain.gain, rate, volume * depth)

    if (rate < 1) {
      sway(space, filter.frequency, rate * 0.63, frequency * depth * 0.4)
    }

    source.start(0, Math.random() * 10)
    space.sources.push(source)
  }

  return startBed
}

export const hum = (
  note: number,
  volume: number,
  wave: OscillatorType = 'triangle',
  beating = 0.4,
  wetness = 0.3,
): Bed => {
  function startBed(space: Space): void {
    const { context } = space
    const gain = context.createGain()
    const wet = context.createGain()

    gain.gain.value = volume
    wet.gain.value = wetness
    gain.connect(space.dry)
    gain.connect(wet).connect(space.wet)

    const offsets = [-beating / 2, beating / 2]

    for (const offset of offsets) {
      const oscillator = context.createOscillator()

      oscillator.type = wave
      oscillator.frequency.value = midiToFrequency(note) + offset
      oscillator.connect(gain)
      oscillator.start()
      space.sources.push(oscillator)
    }

    sway(space, gain.gain, 0.05 + Math.random() * 0.05, volume * 0.35)
  }

  return startBed
}
