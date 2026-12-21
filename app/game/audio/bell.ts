import { midiToFrequency, tone } from './synth'

export function playBell(time: number, chord: readonly number[], echo?: AudioNode, volume = 0.07): void {
  const root = chord[0] ?? 49
  for (const [note, share] of [[root + 24, 1], [root + 36, 0.43], [root + 43, 0.21]] as const) {
    const frequency = midiToFrequency(note)
    tone('triangle', frequency, frequency, time, 2.2, volume * share, echo, { hold: 0.02 })
  }
}
