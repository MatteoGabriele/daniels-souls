import { chordLadder } from './harmony'
import { midiToFrequency, noise, tone } from './synth'
import { STEP } from './tempo'

export interface LayerStep {
  time: number
  swung: number
  step: number
  chord: readonly number[]
  level: number
  output?: AudioNode
  echo?: AudioNode
}

const ARPEGGIO_ORDER = [0, 1, 2, 3, 4, 3, 2, 1]

export function playVoiceLayers(layer: LayerStep): void {
  if (layer.level >= 0.25) playSparkle(layer)
  if (layer.level >= 0.5) playChoir(layer)
  if (layer.level >= 1) playOctaveBass(layer)
}

function playSparkle({ swung, step, chord, level, echo }: LayerStep): void {
  if (step % 2 !== 0) return
  const ladder = chordLadder(chord, 76, 96)
  const note = ladder[ARPEGGIO_ORDER[(step / 2) % ARPEGGIO_ORDER.length] ?? 0] ?? 76
  const frequency = midiToFrequency(note)
  tone(0.125, frequency, frequency, swung, STEP * 0.8, 0.008 + level * 0.008, echo)
}

function playChoir({ time, step, chord, output }: LayerStep): void {
  if (step !== 0) return
  for (const note of chordLadder(chord, 64, 76).slice(0, 3)) {
    const frequency = midiToFrequency(note)
    tone(0.5, frequency, frequency, time, STEP * 15, 0.014, output, { attack: 0.25, hold: 0.8, vibrato: 2.5, vibratoRate: 5, vibratoDelay: 0.3 })
  }
}

function playOctaveBass({ swung, step, chord, output }: LayerStep): void {
  if (step % 4 !== 2) return
  const frequency = midiToFrequency(chord[0] ?? 52)
  tone('triangle', frequency, frequency, swung, STEP * 0.9, 0.14, output, { hold: 0.5 })
  noise(swung, 0.05, 0.03, false, output)
}
