import { midiToFrequency, noise, tone } from './synth'

export function timpani(time: number, note: number, volume: number, output?: AudioNode): void {
  const frequency = midiToFrequency(note)
  tone('triangle', frequency * 1.4, frequency, time, 0.9, volume, output, { slide: 0.06, hold: 0.08 })
  tone('triangle', frequency * 2, frequency * 2, time, 0.35, volume * 0.25, output, { hold: 0.05 })
  noise(time, 0.04, volume * 0.12, true, output)
}
