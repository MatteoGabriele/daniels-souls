import { midiToFrequency, tone } from '../tone.ts'

export function bowedBass(
  time: number,
  note: number,
  length: number,
  volume: number,
  output?: AudioNode,
): void {
  const frequency = midiToFrequency(note)

  tone('triangle', frequency, frequency, time, length, volume, output, { attack: 0.08, hold: 0.8 })
  tone(0.25, frequency * 2, frequency * 2, time, length, 0.02, output, { attack: 0.4, hold: 0.8 })
}

export function horn(
  time: number,
  note: number,
  length: number,
  volume: number,
  output?: AudioNode,
): void {
  const frequency = midiToFrequency(note)

  tone(0.25, frequency * 0.985, frequency, time, length, volume, output, {
    attack: 0.06,
    slide: 0.05,
    hold: 0.7,
    vibrato: 3,
    vibratoRate: 5,
    vibratoDelay: Math.min(0.4, length * 0.45),
  })

  tone('triangle', frequency, frequency, time, length, volume * 0.8, output, {
    attack: 0.05,
    hold: 0.7,
  })
}

export function cello(
  time: number,
  note: number,
  length: number,
  volume: number,
  output?: AudioNode,
): void {
  const frequency = midiToFrequency(note)

  tone(0.5, midiToFrequency(note - 1), frequency, time, length, volume, output, {
    attack: 0.09,
    slide: 0.07,
    hold: 0.75,
    vibrato: 4,
    vibratoRate: 5,
    vibratoDelay: Math.min(0.35, length * 0.4),
  })

  tone('triangle', frequency, frequency, time, length, volume * 0.7, output, {
    attack: 0.09,
    hold: 0.75,
  })
}

export function brassStab(
  time: number,
  notes: readonly number[],
  length: number,
  volume: number,
  output?: AudioNode,
): void {
  for (const note of notes) {
    const frequency = midiToFrequency(note)

    tone(0.25, frequency, frequency, time, length, volume, output, { attack: 0.01, hold: 0.35 })
  }
}

export function choirChant(
  time: number,
  notes: readonly number[],
  length: number,
  volume: number,
  output?: AudioNode,
): void {
  for (const note of notes) {
    const frequency = midiToFrequency(note)

    tone(0.4, frequency, frequency, time, length, volume, output, {
      attack: 0.06,
      hold: 0.7,
      vibrato: 3,
      vibratoRate: 5,
      vibratoDelay: 0.5,
    })
  }
}
