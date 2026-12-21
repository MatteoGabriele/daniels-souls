import { playBell } from './bell'
import { playDrums } from './drums'
import { midiToFrequency, noise, organ, strum, tone } from './synth'
import { STEP, STEPS_PER_BAR, SWING } from './tempo'
import { playVoiceLayers } from './voiceLayers'

export const CHORDS = {
  Em: [40, 55, 59, 64, 67],
  C: [48, 55, 60, 64, 67],
  Am: [45, 57, 60, 64, 69],
  B7: [47, 59, 63, 66, 69],
  A: [45, 57, 61, 64, 69],
  Csm: [49, 56, 61, 64, 68],
  Fsm: [42, 54, 57, 61, 66],
  Gs7: [44, 56, 60, 63, 66],
} as const

export type ChordName = keyof typeof CHORDS
export type Phrase = [step: number, note: number, length: number][]

export const INTRO_BARS: ChordName[] = ['Em', 'Am', 'Em', 'B7']
export const MAIN_BARS: ChordName[] = ['Em', 'Em', 'C', 'Am', 'Em', 'C', 'B7', 'B7']

const HOOK: Phrase[] = [
  [[0, 71, 2], [2, 72, 1], [3, 71, 1], [4, 67, 3], [8, 64, 2], [10, 67, 2], [12, 71, 4]],
  [[2, 74, 1], [3, 72, 1], [4, 71, 4], [10, 67, 1], [11, 69, 1], [12, 71, 4]],
  [[0, 72, 3], [3, 71, 1], [4, 72, 2], [6, 76, 6], [12, 74, 2], [14, 72, 2]],
  [[0, 71, 4], [4, 69, 2], [6, 67, 2], [8, 69, 8]],
  [[0, 79, 4], [4, 78, 2], [6, 76, 2], [8, 71, 6], [14, 72, 2]],
  [[0, 76, 3], [3, 74, 1], [4, 72, 4], [10, 71, 1], [11, 72, 1], [12, 76, 4]],
  [[0, 75, 4], [4, 78, 2], [6, 81, 6], [12, 78, 2], [14, 75, 2]],
  [[0, 71, 6], [6, 69, 2], [8, 66, 6]],
]

const SOLO: Phrase[] = [
  [[0, 83, 6], [6, 79, 2], [8, 78, 8]],
  [[0, 76, 4], [4, 79, 2], [6, 78, 2], [8, 71, 8]],
  [[0, 84, 6], [6, 83, 2], [8, 79, 8]],
  [[0, 81, 4], [4, 79, 2], [6, 76, 2], [8, 72, 8]],
  [[0, 79, 6], [6, 78, 2], [8, 76, 4], [12, 71, 4]],
  [[0, 76, 6], [6, 72, 2], [8, 67, 8]],
  [[0, 75, 4], [4, 78, 4], [8, 81, 6], [14, 79, 2]],
  [[0, 78, 12]],
]

const JUNGLE_STRUM_STEPS = [0, 3, 6, 10, 12]
const BOOGIE_MAJOR = [0, 4, 7, 9, 10, 9, 7, 4]
const BOOGIE_MINOR = [0, 3, 7, 8, 10, 8, 7, 3]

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

export function playOrganBar(time: number, position: SongPosition, lastIntroBar: boolean): void {
  const { step, bar, output } = position
  const chord = chordFor(INTRO_BARS, bar)
  if (step !== 0) return
  const length = STEP * STEPS_PER_BAR * (lastIntroBar ? 0.5 : 0.98)
  organ(time, chord.slice(1), length, output, 0.05)
  const pedal = midiToFrequency(chord[0] ?? 40)
  tone('triangle', pedal, pedal, time, length, 0.12, output, { attack: 0.2, hold: 0.85 })
}

export function playGroove(time: number, position: SongPosition): void {
  const { step, bar, loop, output, echo } = position
  const swung = time + (step % 2 ? STEP * SWING : 0)
  const chord = chordFor(MAIN_BARS, bar)
  const breakdown = loop % 4 === 2 && position.voiceLevel < 0.75

  playDrums(time, swung, step, position.bossBeat, breakdown, output)
  if (step === 0) organ(time, chord.slice(1, 4), STEP * STEPS_PER_BAR * 0.98, output, 0.018)
  if (step === 0 && bar === 0) playBell(time, chord, echo, 0.05)
  playVoiceLayers({ time, swung, step, chord, level: position.voiceLevel, output, echo })
  if (breakdown) {
    playBreakdown(time, chord, bar, step, output, echo)
    return
  }
  playBoogieBass(swung, chord, step, output)
  if (JUNGLE_STRUM_STEPS.includes(step)) playStrum(swung, chord, step, echo)
  playLead(HOOK, swung, bar, step, loop % 4 === 3, echo)
  if (bar === MAIN_BARS.length - 1 && step === 12 && loop % 2 === 1) playShout(time, output)
}

function playBreakdown(time: number, chord: readonly number[], bar: number, step: number, output?: AudioNode, echo?: AudioNode): void {
  if (step === 0) {
    const root = midiToFrequency(chord[0] ?? 40)
    tone('triangle', root, root, time, STEP * 15, 0.14, output, { attack: 0.05, hold: 0.8 })
    for (const note of chord.slice(1)) {
      const frequency = midiToFrequency(note)
      tone(0.5, frequency, frequency, time, STEP * 15, 0.012, output, { attack: 0.3, hold: 0.8 })
    }
  }
  playLead(SOLO, time, bar, step, false, echo)
}

function playBoogieBass(time: number, chord: readonly number[], step: number, output?: AudioNode): void {
  if (step % 2 !== 0) return
  const root = chord[0] ?? 40
  const minor = chord.some((note) => (note - root) % 12 === 3)
  const pattern = minor ? BOOGIE_MINOR : BOOGIE_MAJOR
  const frequency = midiToFrequency(36 + ((root - 36) % 12) + (pattern[step / 2] ?? 0))
  tone('triangle', frequency, frequency, time, STEP * 1.6, step % 4 === 0 ? 0.2 : 0.15, output, { hold: 0.5 })
}

function playStrum(time: number, chord: readonly number[], step: number, echo?: AudioNode): void {
  const accent = step === 0 || step === 12
  strum(time, chord.slice(1), echo, accent ? 0.022 : 0.015, accent ? 0.14 : 0.08, 0.125, 0.01)
}

export function playLead(phrases: Phrase[], time: number, bar: number, step: number, harmony: boolean, echo?: AudioNode): void {
  for (const [noteStep, note, length] of phrases[bar] ?? []) {
    if (noteStep !== step) continue
    playSaxNote(time, note, STEP * length, 0.05, echo)
    if (harmony) playSaxNote(time, note - 5, STEP * length, 0.025, echo)
  }
}

function playSaxNote(time: number, note: number, length: number, volume: number, echo?: AudioNode): void {
  const target = midiToFrequency(note)
  const body = midiToFrequency(note - 12)
  tone(0.25, midiToFrequency(note - 1), target, time, length, volume, echo, { slide: 0.04, hold: 0.7, vibrato: 6, vibratoRate: 5.5, vibratoDelay: Math.min(0.22, length * 0.5) })
  tone('triangle', body, body, time, length, volume * 0.8, undefined, { hold: 0.7 })
}

function playShout(time: number, output?: AudioNode): void {
  for (const [from, to] of [[620, 420], [470, 320], [930, 640]] as const) tone(0.5, from, to, time, 0.16, 0.035, output, { hold: 0.4 })
  noise(time, 0.06, 0.08, false, output)
}
