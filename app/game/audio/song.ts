import { midiToFrequency, organ, tone } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'

export const CHORDS = {
  Em: [40, 55, 59, 64, 67],
  EmOverDs: [39, 55, 59, 64, 67],
  EmOverD: [38, 55, 59, 64, 67],
  Csm7b5: [37, 55, 59, 61, 64],
  C: [48, 55, 60, 64, 67],
  F: [41, 53, 57, 60, 65],
  Am: [45, 57, 60, 64, 69],
  B7: [47, 59, 63, 66, 69],
  Am9: [45, 55, 59, 60, 64],
  D9: [38, 54, 57, 60, 64],
  Fmaj7: [41, 53, 57, 60, 64],
  E7: [40, 56, 59, 62, 64],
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
}

export function chordFor(bars: ChordName[], bar: number): readonly number[] {
  const index = ((bar % bars.length) + bars.length) % bars.length
  return CHORDS[bars[index] ?? 'Em']
}

export function bassRoot(chord: readonly number[]): number {
  return 36 + (((chord[0] ?? 40) - 36) % 12)
}

export function playOrganBar(time: number, position: SongPosition, lastIntroBar: boolean): void {
  const { step, bar, output } = position
  const chord = chordFor(INTRO_BARS, bar)
  if (step !== 0) return
  const length = STEP * STEPS_PER_BAR * (lastIntroBar ? 0.5 : 0.98)
  organ(time, chord.slice(1), length, output, 0.05)
  const pedal = midiToFrequency(chord[0] ?? 40)
  tone('triangle', pedal, pedal, time, length, 0.12, output, { attack: 0.2, hold: 0.85 })
}

export function playLead(phrases: Phrase[], time: number, bar: number, step: number, harmony: boolean, echo?: AudioNode): void {
  for (const [noteStep, note, length] of phrases[bar] ?? []) {
    if (noteStep !== step) continue
    playSaxNote(time, note, STEP * length, 0.12, echo)
    if (harmony) playSaxNote(time, note - 5, STEP * length, 0.06, echo)
  }
}

function playSaxNote(time: number, note: number, length: number, volume: number, echo?: AudioNode): void {
  const target = midiToFrequency(note)
  tone(0.25, midiToFrequency(note - 1), target, time, length, volume, echo, { slide: 0.04, hold: 0.7, vibrato: 6, vibratoRate: 5.5, vibratoDelay: Math.min(0.22, length * 0.5) })
  tone('triangle', target, target, time, length, volume * 0.6, echo, { hold: 0.7 })
}
