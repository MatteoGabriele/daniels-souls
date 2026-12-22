import { playBell } from './bell'
import { chordLadder } from './harmony'
import { bassRoot, chordFor, type ChordName, type Phrase, type SongPosition } from './song'
import { midiToFrequency, tone } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'
import { timpani } from './timpani'
import { playVoiceLayers } from './voiceLayers'

export const LAMENT_BARS: ChordName[] = [
  'Em', 'EmOverDs', 'EmOverD', 'Csm7b5', 'C', 'Am', 'B7', 'B7',
  'C', 'Am', 'F', 'B7', 'Em', 'C', 'F', 'B7',
]

const MELODY: Phrase[] = [
  [[0, 64, 6], [6, 59, 2], [8, 67, 8]],
  [[0, 66, 6], [6, 64, 2], [8, 59, 8]],
  [[0, 62, 6], [6, 64, 2], [8, 67, 4], [12, 66, 4]],
  [[0, 64, 12], [12, 61, 4]],
  [[0, 60, 6], [6, 59, 2], [8, 64, 8]],
  [[0, 69, 6], [6, 67, 2], [8, 64, 4], [12, 60, 4]],
  [[0, 63, 8], [8, 66, 4], [12, 69, 4]],
  [[0, 66, 12], [12, 63, 4]],
  [[0, 64, 8], [8, 67, 4], [12, 64, 4]],
  [[0, 69, 12], [12, 67, 2], [14, 64, 2]],
  [[0, 65, 8], [8, 60, 4], [12, 57, 4]],
  [[0, 59, 6], [6, 63, 2], [8, 66, 8]],
  [[0, 67, 6], [6, 66, 2], [8, 64, 8]],
  [[0, 60, 6], [6, 64, 2], [8, 67, 8]],
  [[0, 69, 6], [6, 65, 2], [8, 60, 8]],
  [[0, 66, 6], [6, 63, 2], [8, 59, 4], [12, 62, 2], [14, 63, 2]],
]

const HARP_ORDER = [0, 2, 1, 3, 2, 4, 3, 1]
const BELL_BARS = [0, 12]
const TIMPANI_BARS = [0, 4, 8, 12]
const ROLL_BAR = LAMENT_BARS.length - 1
const CHOIR_FROM = 8
const BAR_LENGTH = STEP * STEPS_PER_BAR

export function playLamentSong(time: number, position: SongPosition): void {
  const { step, bar, loop, voiceLevel, output, echo } = position
  const chord = chordFor(LAMENT_BARS, bar)
  const sparse = loop % 2 === 1 && bar < CHOIR_FROM && voiceLevel < 0.75

  playVoiceLayers({ time, step, chord, level: voiceLevel, output, echo })
  playPercussion(time, step, bar, chord, position.bossBeat, output, echo)
  if (step === 0) {
    playBass(time, chord, output)
    playStrings(time, chord, echo)
    if (bar >= CHOIR_FROM) playChoir(time, chord, echo)
  }
  if (!sparse) playHarp(time, step, chord, echo)
  playMelody(time, bar, step, voiceLevel >= 0.75, echo)
}

function playPercussion(time: number, step: number, bar: number, chord: readonly number[], bossBeat: boolean, output?: AudioNode, echo?: AudioNode): void {
  const root = bassRoot(chord)
  if (step === 0 && BELL_BARS.includes(bar)) playBell(time, chord, echo, 0.1)
  if (step === 0 && TIMPANI_BARS.includes(bar)) timpani(time, root, 0.32, output)
  if (bar === ROLL_BAR && step >= 8) timpani(time, root, 0.06 + (step - 8) * 0.025, output)
  if (bossBeat && (step === 8 || (step === 0 && !TIMPANI_BARS.includes(bar)))) timpani(time, root, 0.28, output)
}

function playBass(time: number, chord: readonly number[], output?: AudioNode): void {
  const root = midiToFrequency(bassRoot(chord))
  tone('triangle', root, root, time, BAR_LENGTH * 0.97, 0.17, output, { attack: 0.05, hold: 0.75 })
  tone(0.25, root * 2, root * 2, time, BAR_LENGTH * 0.97, 0.022, output, { attack: 0.35, hold: 0.8 })
}

function playStrings(time: number, chord: readonly number[], echo?: AudioNode): void {
  for (const note of chord.slice(1)) {
    for (const detune of [0.997, 1.003]) {
      const frequency = midiToFrequency(note) * detune
      tone(0.5, frequency, frequency, time, BAR_LENGTH * 1.02, 0.011, echo, { attack: 0.7, hold: 0.75, vibrato: 2, vibratoRate: 4.5, vibratoDelay: 0.5 })
    }
  }
}

function playChoir(time: number, chord: readonly number[], echo?: AudioNode): void {
  for (const note of chordLadder(chord, 55, 67).slice(-3)) {
    const frequency = midiToFrequency(note)
    tone(0.4, frequency, frequency, time, BAR_LENGTH, 0.012, echo, { attack: 0.9, hold: 0.7, vibrato: 3, vibratoRate: 5, vibratoDelay: 0.6 })
  }
}

function playHarp(time: number, step: number, chord: readonly number[], echo?: AudioNode): void {
  if (step % 2 !== 0) return
  const ladder = chordLadder(chord, 52, 71)
  const note = ladder[HARP_ORDER[step / 2] ?? 0] ?? 52
  const frequency = midiToFrequency(note)
  tone(0.125, frequency, frequency, time, STEP * 3, 0.03, echo, { hold: 0.05 })
}

function playMelody(time: number, bar: number, step: number, octaveDouble: boolean, echo?: AudioNode): void {
  for (const [noteStep, note, length] of MELODY[bar] ?? []) {
    if (noteStep !== step) continue
    playCelloNote(time, note, STEP * length, 0.1, echo)
    if (octaveDouble) playCelloNote(time, note - 12, STEP * length, 0.07, echo)
  }
}

function playCelloNote(time: number, note: number, length: number, volume: number, echo?: AudioNode): void {
  const target = midiToFrequency(note)
  const options = { attack: 0.08, slide: 0.07, hold: 0.75, vibrato: 4, vibratoRate: 5, vibratoDelay: Math.min(0.35, length * 0.4) }
  tone(0.5, midiToFrequency(note - 1), target, time, length, volume, echo, options)
  tone('triangle', target, target, time, length, volume * 0.7, echo, { attack: 0.08, hold: 0.75 })
}
