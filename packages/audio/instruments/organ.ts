import { midiToFrequency, tone } from '../tone.ts'

export function organ(
  start: number,
  notes: readonly number[],
  duration: number,
  output?: AudioNode,
  volume = 0.045,
): void {
  notes.forEach((note) => {
    const low = midiToFrequency(note)
    const high = midiToFrequency(note + 12)

    tone(0.5, low, low, start, duration, volume, output, {
      attack: 0.14,
      hold: 0.85,
      vibrato: 1.5,
      vibratoRate: 5,
    })

    tone(0.25, high, high, start, duration, volume * 0.4, output, { attack: 0.18, hold: 0.85 })
  })
}
