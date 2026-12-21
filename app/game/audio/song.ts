import { playDrums } from './drums'
import { midiToFrequency, noise, organ, tone } from './synth'
import { STEP, STEPS_PER_BAR, SWING } from './tempo'
import { playVoiceLayers } from './voiceLayers'

export const CHORDS = {
  A: [45, 57, 61, 64, 68],
  Fsm: [42, 54, 57, 61, 64],
  D: [50, 62, 66, 69, 73],
  Bm: [47, 59, 62, 66, 69],
  Csm: [49, 61, 64, 68, 71],
  E: [40, 59, 64, 68, 71],
} as const

type ChordName = keyof typeof CHORDS
type Phrase = [step: number, note: number, length: number][]

export const INTRO_BARS: ChordName[] = ['A', 'Fsm', 'D', 'E']
export const MAIN_BARS: ChordName[] = ['A', 'A', 'D', 'D', 'Bm', 'Csm', 'D', 'E']

const HOOK: Phrase[] = [
  [[2, 73, 1], [3, 76, 1], [4, 78, 4], [10, 76, 1], [11, 78, 1], [12, 81, 4]],
  [[0, 80, 2], [2, 78, 2], [4, 76, 6], [12, 73, 2], [14, 71, 2]],
  [[2, 74, 1], [3, 78, 1], [4, 81, 4], [10, 78, 1], [11, 81, 1], [12, 85, 4]],
  [[0, 83, 2], [2, 81, 2], [4, 78, 6], [12, 76, 4]],
  [[2, 74, 1], [3, 76, 1], [4, 78, 2], [6, 81, 2], [8, 78, 4], [12, 76, 4]],
  [[0, 76, 2], [2, 73, 2], [4, 76, 2], [6, 80, 2], [8, 76, 4], [12, 73, 4]],
  [[2, 73, 1], [3, 76, 1], [4, 78, 4], [10, 81, 1], [11, 83, 1], [12, 85, 4]],
  [[0, 83, 4], [4, 80, 4], [8, 76, 8]],
]

const BASS_STEPS: Record<number, number> = { 0: 0, 3: 12, 4: 0, 6: 12, 8: 0, 11: 12, 12: 0, 14: 12 }
const STAB_STEPS = [3, 6, 10]
const MARIMBA_ORDER = [0, 2, 1, 3, 2, 4, 3, 1]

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
  return CHORDS[bars[index] ?? 'A']
}

export function playOrganBar(time: number, position: SongPosition, lastIntroBar: boolean): void {
  const { step, bar, output } = position
  const chord = chordFor(INTRO_BARS, bar)
  if (step !== 0) return
  const length = STEP * STEPS_PER_BAR * (lastIntroBar ? 0.5 : 0.98)
  organ(time, chord.slice(1), length, output, 0.05)
  const pedal = midiToFrequency(chord[0] ?? 45)
  tone('triangle', pedal, pedal, time, length, 0.12, output, { attack: 0.2, hold: 0.85 })
}

export function playGroove(time: number, position: SongPosition): void {
  const { step, bar, loop, output, echo } = position
  const swung = time + (step % 2 ? STEP * SWING : 0)
  const chord = chordFor(MAIN_BARS, bar)
  const breakdown = loop % 4 === 2

  playDrums(time, swung, step, position.bossBeat, output)
  playVoiceLayers({ time, swung, step, chord, level: position.voiceLevel, output, echo })
  playBass(swung, chord, step, output)
  if (STAB_STEPS.includes(step)) playStab(swung, chord, output)
  if (breakdown) playMarimba(swung, chord, step, echo)
  else playHook(swung, bar, step, loop % 4 === 3 || position.voiceLevel >= 0.75, echo)
  if (bar === MAIN_BARS.length - 1 && step === 14) noise(time, 0.25, 0.1, true, output)
}

function playBass(time: number, chord: readonly number[], step: number, output?: AudioNode): void {
  const octave = BASS_STEPS[step]
  if (octave === undefined) return
  const root = chord[0] ?? 45
  const frequency = midiToFrequency(36 + ((root - 36) % 12) + octave)
  tone('triangle', frequency, frequency, time, STEP * 1.1, octave ? 0.15 : 0.22, output, { hold: 0.5 })
}

function playStab(time: number, chord: readonly number[], output?: AudioNode): void {
  for (const note of chord.slice(1)) {
    const frequency = midiToFrequency(note)
    tone(0.25, frequency, frequency, time, STEP * 1.4, 0.016, output, { hold: 0.35 })
  }
}

function playMarimba(time: number, chord: readonly number[], step: number, echo?: AudioNode): void {
  const notes = chord.slice(1)
  const note = (notes[MARIMBA_ORDER[step % MARIMBA_ORDER.length] ?? 0] ?? 64) + 12
  const frequency = midiToFrequency(note)
  tone('triangle', frequency, frequency, time, STEP * 0.9, 0.06, echo, { hold: 0.1 })
}

function playHook(time: number, bar: number, step: number, harmony: boolean, echo?: AudioNode): void {
  for (const [noteStep, note, length] of HOOK[bar] ?? []) {
    if (noteStep !== step) continue
    playSaxNote(time, note, STEP * length, 0.05, echo)
    if (harmony) playSaxNote(time, note + 12, STEP * length, 0.02, echo)
  }
}

function playSaxNote(time: number, note: number, length: number, volume: number, echo?: AudioNode): void {
  const target = midiToFrequency(note)
  const body = midiToFrequency(note - 12)
  tone(0.25, midiToFrequency(note - 1), target, time, length, volume, echo, { slide: 0.035, hold: 0.7, vibrato: 5, vibratoRate: 5.5, vibratoDelay: Math.min(0.2, length * 0.5) })
  tone('triangle', body, body, time, length, volume * 0.8, undefined, { hold: 0.7 })
}
