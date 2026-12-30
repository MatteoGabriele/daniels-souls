import { midiToFrequency, noiseLoop, type Space } from '#engine/audio'
import { NODE_MODULES } from '../../belts'
import { sway } from './beds'
import { createNearSource } from './nearSource'

interface Wind {
  frequency: number
  sweep: number
  width: number
  volume: number
  rate: number
  side: number
}

const RANGE = 330
const VOLUME = 0.45
const ECHO = 0.35

const WINDS: Wind[] = [
  { frequency: 420, sweep: 170, width: 2, volume: 0.2, rate: 0.11, side: -0.5 },
  { frequency: 820, sweep: 340, width: 7, volume: 0.26, rate: 0.17, side: 0.6 },
  { frequency: 1350, sweep: 480, width: 11, volume: 0.16, rate: 0.071, side: -0.7 },
]

const PAD = [
  { note: 40, volume: 0.022, rate: 0.05 },
  { note: 52, volume: 0.018, rate: 0.083 },
  { note: 59, volume: 0.014, rate: 0.061 },
  { note: 71, volume: 0.006, rate: 0.13 },
] as const

export function createVortex(space: Space): (viewX: number) => void {
  const { input, followView } = createNearSource(space, {
    x: NODE_MODULES.x,
    range: RANGE,
    volume: VOLUME,
    echo: ECHO,
  })

  for (const wind of WINDS) {
    addWind(space, input, wind)
  }

  addPad(space, input)

  return followView
}

function addWind(
  space: Space,
  output: AudioNode,
  { frequency, sweep, width, volume, rate, side }: Wind,
): void {
  const { context } = space
  const source = context.createBufferSource()
  const filter = context.createBiquadFilter()
  const gain = context.createGain()
  const panner = context.createStereoPanner()

  source.buffer = noiseLoop(context)
  source.loop = true
  filter.type = 'bandpass'
  filter.frequency.value = frequency
  filter.Q.value = width
  gain.gain.value = volume
  source.connect(filter).connect(gain).connect(panner).connect(output)
  sway(space, filter.frequency, rate, sweep)
  sway(space, gain.gain, rate * 1.6, volume * 0.5)
  sway(space, panner.pan, rate, side)
  source.start(0, Math.random() * 10)
  space.sources.push(source)
}

function addPad(space: Space, output: AudioNode): void {
  const { context } = space

  for (const { note, volume, rate } of PAD) {
    const gain = context.createGain()

    gain.gain.value = volume
    gain.connect(output)
    sway(space, gain.gain, rate, volume * 0.7)

    const detunes = [0.998, 1.002]

    for (const detune of detunes) {
      const oscillator = context.createOscillator()

      oscillator.type = 'sine'
      oscillator.frequency.value = midiToFrequency(note) * detune
      oscillator.connect(gain)
      oscillator.start()
      space.sources.push(oscillator)
    }
  }
}
