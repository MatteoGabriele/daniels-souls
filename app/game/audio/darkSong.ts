import { chordLadder } from './harmony'
import { chordFor, playLead, type ChordName, type Phrase, type SongPosition } from './song'
import { clap, kick, midiToFrequency, noise, organ, tone } from './synth'
import { STEP, STEPS_PER_BAR } from './tempo'

export const DARK_BARS: ChordName[] = ['Csm', 'Csm', 'A', 'A', 'Fsm', 'Fsm', 'Gs7', 'Gs7']

const LAMENT: Phrase[] = [
  [[0, 68, 4], [4, 71, 2], [6, 73, 6], [12, 71, 2], [14, 68, 2]],
  [[0, 66, 3], [3, 64, 1], [4, 61, 10]],
  [[0, 69, 4], [4, 73, 2], [6, 76, 6], [12, 75, 2], [14, 73, 2]],
  [[0, 71, 4], [4, 69, 4], [8, 68, 8]],
  [[0, 73, 2], [2, 76, 2], [4, 78, 6], [10, 76, 2], [12, 73, 4]],
  [[0, 69, 4], [4, 68, 2], [6, 66, 10]],
  [[0, 68, 4], [4, 72, 4], [8, 75, 4], [12, 78, 4]],
  [[0, 80, 8], [8, 79, 2], [10, 78, 2], [12, 75, 4]],
]

const KICK_STEPS = [0, 3, 10]
const FILL_STEPS = [12, 13, 14, 15]
const BAR_LENGTH = STEP * STEPS_PER_BAR

export function playDarkGroove(time: number, position: SongPosition): void {
  const { step, bar, loop, output, echo } = position
  const chord = chordFor(DARK_BARS, bar)
  playDarkDrums(time, step, bar, output, echo)
  playPulseBass(time, chord, step, output)
  if (step === 0) playDrone(time, chord, output, echo)
  if (step === 0 && bar % 4 === 0) playBell(time, chord, echo)
  if (loop > 0 || bar >= 4) playLead(LAMENT, time, bar, step, loop % 2 === 1, echo)
}

function playDarkDrums(time: number, step: number, bar: number, output?: AudioNode, echo?: AudioNode): void {
  if (KICK_STEPS.includes(step)) kick(time, output, step === 3 ? 0.3 : 0.6)
  if (step === 8) {
    clap(time, echo, 0.26)
    noise(time, 0.22, 0.1, true, echo)
  }
  noise(time, 0.02, step % 2 ? 0.012 : 0.025, false, output)
  if (bar === DARK_BARS.length - 1 && FILL_STEPS.includes(step)) {
    const pitch = 190 - (step - 12) * 30
    tone('triangle', pitch, pitch * 0.6, time, 0.14, 0.18, output, { hold: 0.15 })
  }
}

function playPulseBass(time: number, chord: readonly number[], step: number, output?: AudioNode): void {
  if (step % 2 !== 0) return
  const root = chord[0] ?? 49
  const low = midiToFrequency(36 + ((root - 36) % 12))
  const frequency = step % 4 === 2 ? low * 2 : low
  tone('triangle', frequency, frequency, time, STEP * 1.4, step % 8 === 0 ? 0.2 : 0.14, output, { hold: 0.4 })
}

function playDrone(time: number, chord: readonly number[], output?: AudioNode, echo?: AudioNode): void {
  organ(time, chord.slice(1, 4), BAR_LENGTH * 0.98, output, 0.035)
  for (const note of chordLadder(chord, 61, 73).slice(0, 3)) {
    for (const detune of [0.996, 1.004]) {
      const frequency = midiToFrequency(note) * detune
      tone(0.5, frequency, frequency, time, BAR_LENGTH, 0.008, echo, { attack: 0.4, hold: 0.8, vibrato: 2.5, vibratoRate: 4.5, vibratoDelay: 0.4 })
    }
  }
}

function playBell(time: number, chord: readonly number[], echo?: AudioNode): void {
  const root = chord[0] ?? 49
  for (const [note, volume] of [[root + 24, 0.07], [root + 36, 0.03], [root + 43, 0.015]] as const) {
    const frequency = midiToFrequency(note)
    tone('triangle', frequency, frequency, time, 2.2, volume, echo, { hold: 0.02 })
  }
}
