import { noise } from '../noise.ts'
import { midiToFrequency, tone } from '../tone.ts'

export function kick(start: number, output?: AudioNode, volume = 0.5): void {
  tone('triangle', 160, 40, start, 0.12, volume, output, { hold: 0.1 })
}

export function timpani(time: number, note: number, volume: number, output?: AudioNode): void {
  const frequency = midiToFrequency(note)

  tone('triangle', frequency * 1.4, frequency, time, 0.9, volume, output, {
    slide: 0.06,
    hold: 0.08,
  })

  tone('triangle', frequency * 2, frequency * 2, time, 0.35, volume * 0.25, output, { hold: 0.05 })
  noise(time, 0.04, volume * 0.12, true, output)
}

export function playBell(
  time: number,
  chord: readonly number[],
  echo?: AudioNode,
  volume = 0.07,
): void {
  const root = chord[0] ?? 49

  for (const [note, share] of [
    [root + 24, 1],
    [root + 36, 0.43],
    [root + 43, 0.21],
  ] as const) {
    const frequency = midiToFrequency(note)

    tone('triangle', frequency, frequency, time, 2.2, volume * share, echo, { hold: 0.02 })
  }
}
