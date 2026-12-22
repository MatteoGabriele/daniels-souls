import { midiToFrequency, organ, tone } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'

export const CHORDS = {
  Em: [40, 55, 59, 64, 67],
  D: [38, 50, 57, 62, 66],
  B: [35, 47, 54, 59, 63],
  C: [48, 55, 60, 64, 67],
  F: [41, 53, 57, 60, 65],
  Am: [45, 57, 60, 64, 69],
  B7: [47, 59, 63, 66, 69],
} as const

export type ChordName = keyof typeof CHORDS
export type Phrase = [step: number, note: number, length: number][]

export const INTRO_BARS: ChordName[] = ['Em', 'Am', 'Em', 'B7']

export interface SongPosition {
  step: number
  bar: number
  loop: number
  bossBeat: boolean
  voiceLevel: number
  output?: AudioNode
  echo?: AudioNode
  hall?: AudioNode
}

export function chordFor(bars: ChordName[], bar: number): readonly number[] {
  const index = ((bar % bars.length) + bars.length) % bars.length
  return CHORDS[bars[index] ?? 'Em']
}

export function bassRoot(chord: readonly number[]): number {
  return 36 + (((chord[0] ?? 40) - 36) % 12)
}

export function playOrganBar(time: number, position: SongPosition): void {
  const { step, bar, output } = position
  const chord = chordFor(INTRO_BARS, bar)
  if (step !== 0) return
  const length = STEP * STEPS_PER_BAR * 0.98
  organ(time, chord.slice(1), length, output, 0.05)
  const pedal = midiToFrequency(chord[0] ?? 40)
  tone('triangle', pedal, pedal, time, length, 0.12, output, { attack: 0.2, hold: 0.85 })
}
