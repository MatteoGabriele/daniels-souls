import { chordLadder } from './harmony'
import { bassRoot } from './song'
import { kick, midiToFrequency, noise, tone } from './synth'

export interface TurboStep {
  time: number
  step: number
  chord: readonly number[]
  stepLength: number
  fade: number
  output: AudioNode
  echo: AudioNode
}

const ARPEGGIO_ORDER = [0, 2, 4, 2, 1, 3, 5, 3]

export function playTurboLayer({ time, step, chord, stepLength, fade, output, echo }: TurboStep): void {
  const ladder = chordLadder(chord, 64, 88)
  const lead = midiToFrequency(ladder[ARPEGGIO_ORDER[step % ARPEGGIO_ORDER.length] ?? 0] ?? 76)
  tone(0.125, lead, lead, time, stepLength * 0.7, 0.05 * fade, echo, { hold: 0.3 })

  const root = bassRoot(chord)
  const bass = midiToFrequency(step % 2 === 0 ? root : root + 12)
  tone(0.5, bass, bass, time, stepLength * 0.8, 0.07 * fade, output, { hold: 0.4 })

  if (step % 4 === 0) kick(time, output, 0.45 * fade)
  if (step % 4 === 2) noise(time, stepLength * 0.6, 0.05 * fade, false, output)
}
