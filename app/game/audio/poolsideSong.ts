import { chordLadder } from './harmony'
import { bassRoot, chordFor, playLead, type ChordName, type Phrase, type SongPosition } from './song'
import { clap, kick, midiToFrequency, noise, tone } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'
import { timpani } from './timpani'
import { playVoiceLayers } from './voiceLayers'

export const POOLSIDE_BARS: ChordName[] = ['Am9', 'D9', 'Am9', 'D9', 'Fmaj7', 'E7', 'Am9', 'E7']

const HOOK: Phrase[] = [
  [[0, 64, 2], [2, 67, 2], [4, 69, 3], [8, 67, 1], [9, 64, 2], [12, 62, 2], [14, 64, 2]],
  [[2, 62, 2], [4, 60, 2], [6, 57, 6]],
  [[0, 64, 2], [2, 67, 2], [4, 69, 3], [8, 67, 1], [9, 69, 1], [10, 67, 2], [12, 64, 4]],
  [[0, 66, 2], [2, 64, 2], [4, 62, 2], [6, 60, 4], [12, 57, 2], [14, 60, 2]],
  [[0, 60, 6], [6, 64, 2], [8, 65, 6], [14, 64, 2]],
  [[0, 62, 4], [4, 59, 2], [6, 56, 6], [12, 59, 2], [14, 62, 2]],
  [[0, 64, 3], [3, 62, 1], [4, 60, 2], [6, 57, 8]],
  [[8, 56, 2], [10, 59, 2], [12, 62, 2], [14, 64, 2]],
]

const KICK_STEPS = [0, 8, 10]
const CLAP_STEPS = [4, 12]
const OPEN_HAT_STEPS = [2, 6, 10, 14]
const CONGAS: [step: number, note: number][] = [[3, 64], [6, 57], [7, 64], [11, 64], [14, 57], [15, 57]]
const CLAVE = [[0, 6, 12], [4, 8]]
const BASS: [step: number, interval: number, length: number][] = [
  [0, 0, 3], [3, 12, 1], [6, 0, 1], [7, 7, 1], [8, 0, 2], [10, 12, 1], [11, 10, 1], [14, 7, 1], [15, 12, 1],
]
const STAB_STEPS = [6, 10]
const STEEL_STEPS = [0, 3, 6, 8, 11, 14]
const FILL_STEPS = [12, 13, 14, 15]
const LEAD_IN_FROM = 8
const BAR_LENGTH = STEP * STEPS_PER_BAR

export function playPoolsideSong(time: number, position: SongPosition): void {
  const { step, bar, loop, voiceLevel, output, echo } = position
  const chord = chordFor(POOLSIDE_BARS, bar)
  playVoiceLayers({ time, step, chord, level: voiceLevel, output, echo })
  if (position.bossBeat && (step === 0 || step === 8)) timpani(time, bassRoot(chord), 0.28, output)
  playDrums(time, step, bar, output, echo)
  playPercussion(time, step, bar, output)
  playBass(time, step, chord, output)
  if (step === 0) playPad(time, chord, echo)
  if (bar % 2 === 1 && STAB_STEPS.includes(step)) playStab(time, chord, echo)
  if (loop > 0 || bar >= 4) playSteelDrum(time, step, chord, echo)
  if (loop > 0 || bar >= 4) playLead(HOOK, time, bar, step, (loop % 2 === 0 && loop > 0) || voiceLevel >= 0.75, echo)
}

function playDrums(time: number, step: number, bar: number, output?: AudioNode, echo?: AudioNode): void {
  if (KICK_STEPS.includes(step)) kick(time, output, step === 10 ? 0.35 : 0.55)
  if (CLAP_STEPS.includes(step)) clap(time, echo, 0.14)
  noise(time, 0.015, step % 2 ? 0.006 : 0.012, false, output)
  if (OPEN_HAT_STEPS.includes(step)) noise(time, 0.07, 0.014, false, output)
  if (bar === POOLSIDE_BARS.length - 1) playFill(time, step, output)
}

export function playLeadIn(time: number, step: number, output?: AudioNode, echo?: AudioNode): void {
  if (step >= LEAD_IN_FROM) noise(time, 0.05, 0.004 + (step - LEAD_IN_FROM) * 0.003, false, output)
  if (CLAP_STEPS.includes(step)) clap(time, echo, 0.1)
  playFill(time, step, output)
}

function playFill(time: number, step: number, output?: AudioNode): void {
  if (!FILL_STEPS.includes(step)) return
  const pitch = 420 - (step - 12) * 60
  tone('triangle', pitch, pitch * 0.7, time, 0.12, 0.12, output, { hold: 0.1 })
}

function playPercussion(time: number, step: number, bar: number, output?: AudioNode): void {
  for (const [congaStep, note] of CONGAS) {
    if (congaStep !== step) continue
    const frequency = midiToFrequency(note)
    tone('triangle', frequency * 1.25, frequency, time, 0.14, 0.09, output, { slide: 0.03, hold: 0.1 })
  }
  if (CLAVE[bar % 2]?.includes(step)) tone('triangle', 1250, 1250, time, 0.04, 0.035, output, { hold: 0.1 })
}

function playBass(time: number, step: number, chord: readonly number[], output?: AudioNode): void {
  const root = bassRoot(chord)
  for (const [bassStep, interval, length] of BASS) {
    if (bassStep !== step) continue
    const frequency = midiToFrequency(root + interval)
    const volume = interval === 12 ? 0.14 : 0.19
    tone('triangle', frequency, frequency, time, STEP * length * 0.9, volume, output, { hold: 0.5 })
    if (interval === 12) tone(0.25, frequency, frequency, time, STEP * 0.6, 0.025, output, { hold: 0.2 })
  }
}

function playPad(time: number, chord: readonly number[], echo?: AudioNode): void {
  for (const note of chord.slice(1)) {
    for (const detune of [0.997, 1.003]) {
      const frequency = midiToFrequency(note) * detune
      tone(0.5, frequency, frequency, time, BAR_LENGTH, 0.008, echo, { attack: 0.5, hold: 0.7, vibrato: 2, vibratoRate: 4.5, vibratoDelay: 0.4 })
    }
  }
}

function playStab(time: number, chord: readonly number[], echo?: AudioNode): void {
  for (const note of chord.slice(1)) {
    const frequency = midiToFrequency(note)
    tone(0.25, frequency * 0.97, frequency, time, STEP * 1.2, 0.03, echo, { slide: 0.02, hold: 0.4 })
  }
}

function playSteelDrum(time: number, step: number, chord: readonly number[], echo?: AudioNode): void {
  const index = STEEL_STEPS.indexOf(step)
  if (index < 0) return
  const ladder = chordLadder(chord, 64, 76)
  const note = ladder[(index * 2) % ladder.length] ?? 64
  const frequency = midiToFrequency(note)
  tone('triangle', frequency, frequency, time, STEP * 1.5, 0.028, echo, { hold: 0.05 })
}
