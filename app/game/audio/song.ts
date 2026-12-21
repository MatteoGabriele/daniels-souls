import { clap, kick, midiToFrequency, noise, organ, strum, tone } from './synth'
import { STEP, STEPS_PER_BAR, SWING } from './tempo'
import { playVoiceLayers } from './voiceLayers'

export const CHORDS = {
  B: [47, 54, 59, 63, 66, 71],
  A: [45, 52, 57, 61, 64, 69],
  E: [40, 47, 52, 56, 59, 64],
  Fs: [42, 49, 54, 58, 61, 66],
  Gsm: [44, 51, 56, 59, 63, 68],
} as const

type ChordName = keyof typeof CHORDS

export const INTRO_BARS: ChordName[] = ['B', 'Gsm', 'E', 'Fs']
export const MAIN_BARS: ChordName[] = ['B', 'B', 'A', 'B', 'E', 'E', 'B', 'Fs']

const BEAT_PATTERN = [0, 3, 6, 10, 12]

const LICKS: Record<number, [step: number, note: number, length: number][]> = {
  1: [[0, 78, 3], [3, 80, 1], [4, 78, 2], [6, 75, 2], [8, 73, 2], [10, 71, 6]],
  3: [[2, 71, 1], [3, 73, 1], [4, 75, 2], [6, 78, 4], [12, 75, 2], [14, 73, 2]],
  5: [[0, 76, 3], [3, 75, 1], [4, 73, 2], [6, 71, 2], [8, 68, 4], [12, 71, 4]],
  7: [[0, 73, 2], [2, 75, 2], [4, 78, 2], [6, 80, 2], [8, 83, 6], [14, 82, 2]],
}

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
  return CHORDS[bars[index] ?? 'B']
}

export function playOrganBar(time: number, position: SongPosition, lastIntroBar: boolean): void {
  const { step, bar, output } = position
  const chord = chordFor(INTRO_BARS, bar)
  if (step === 0) {
    const length = STEP * STEPS_PER_BAR * (lastIntroBar ? 0.5 : 0.98)
    organ(time, chord.slice(2), length, output, 0.05)
    const pedal = midiToFrequency((chord[0] ?? 47) - 12)
    tone('triangle', pedal, pedal, time, length, 0.12, output, { attack: 0.2, hold: 0.85 })
  }
  if (lastIntroBar && (step === 10 || step === 12)) clap(time, output, 0.16)
}

export function playGroove(time: number, position: SongPosition): void {
  const { step, bar, loop, output, echo } = position
  const swung = time + (step % 2 ? STEP * SWING : 0)
  const chord = chordFor(MAIN_BARS, bar)
  const onBeat = BEAT_PATTERN.includes(step)

  playDrums(time, swung, position, onBeat)
  playVoiceLayers({ time, swung, step, chord, level: position.voiceLevel, output, echo })

  if (loop % 4 === 3) {
    if (step === 0) organ(time, chord.slice(2), STEP * STEPS_PER_BAR * 0.95, output, 0.04)
    if (onBeat) clap(swung, output, 0.12)
    return
  }

  playGuitar(swung, chord, step, onBeat, output, echo)
  if (onBeat) playBass(swung, chord, output)
  if (loop % 2 === 1 || position.voiceLevel >= 0.75) playLick(swung, bar, step, echo)
  if (bar === MAIN_BARS.length - 1 && step === 14) noise(time, 0.25, 0.1, true, output)
}

function playDrums(time: number, swung: number, position: SongPosition, onBeat: boolean): void {
  const { step, bossBeat, output } = position
  if (step === 0 || step === 8 || (bossBeat && (step === 4 || step === 12))) kick(time, output)
  if (onBeat) tone('triangle', 140, 70, swung, 0.14, 0.3, output, { hold: 0.1 })
  if (step === 4 || step === 12) clap(time, output)
  noise(swung, 0.02, step % 2 ? 0.02 : 0.045, false, output)
}

function playGuitar(time: number, chord: readonly number[], step: number, onBeat: boolean, output?: AudioNode, echo?: AudioNode): void {
  const down = step % 2 === 0
  if (onBeat) {
    strum(time, down ? chord : [...chord].reverse(), echo, 0.03, STEP * 1.3, 0.25, 0.008)
    return
  }
  const muted = chord.slice(1, 4)
  strum(time, down ? muted : [...muted].reverse(), output, 0.012, STEP * 0.25, 0.5, 0.004)
  noise(time, 0.012, 0.03, false, output)
}

function playBass(time: number, chord: readonly number[], output?: AudioNode): void {
  const root = chord[0] ?? 47
  const frequency = midiToFrequency(36 + ((root - 36) % 12))
  tone('triangle', frequency, frequency, time, STEP * 1.6, 0.22, output, { hold: 0.6 })
}

function playLick(time: number, bar: number, step: number, echo?: AudioNode): void {
  for (const [lickStep, note, length] of LICKS[bar] ?? []) {
    if (lickStep !== step) continue
    const frequency = midiToFrequency(note)
    tone(0.125, frequency, frequency, time, STEP * length, 0.045, echo, { vibrato: 4, vibratoRate: 6, vibratoDelay: STEP * 1.5, hold: 0.75 })
  }
}
