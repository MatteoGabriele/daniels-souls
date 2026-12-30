import { bassRoot, chordLadder, midiToFrequency, timpani, tone } from '#engine/audio'

export interface LayerStep {
  time: number
  step: number
  chord: readonly number[]
  level: number
  stepLength: number
  output?: AudioNode
  echo?: AudioNode
}

const ARPEGGIO_ORDER = [0, 1, 2, 3, 4, 3, 2, 1]
const HEARTBEAT_STEPS = [0, 2]

export function playVoiceLayers(layer: LayerStep): void {
  if (layer.level >= 0.25) {
    playSparkle(layer)
  }

  if (layer.level >= 0.5) {
    playChoir(layer)
  }

  if (layer.level >= 1) {
    playHeartbeat(layer)
  }
}

function playSparkle({ time, step, chord, level, stepLength, echo }: LayerStep): void {
  if (step % 2 !== 0) {
    return
  }

  const ladder = chordLadder(chord, 60, 76)
  const note = ladder[ARPEGGIO_ORDER[(step / 2) % ARPEGGIO_ORDER.length] ?? 0] ?? 60
  const frequency = midiToFrequency(note)

  tone('triangle', frequency, frequency, time, stepLength * 0.8, 0.02 + level * 0.015, echo)
}

function playChoir({ time, step, chord, stepLength, output }: LayerStep): void {
  if (step !== 0) {
    return
  }

  for (const note of chordLadder(chord, 52, 64).slice(0, 3)) {
    const frequency = midiToFrequency(note)

    tone(0.5, frequency, frequency, time, stepLength * 15, 0.014, output, {
      attack: 0.25,
      hold: 0.8,
      vibrato: 2.5,
      vibratoRate: 5,
      vibratoDelay: 0.3,
    })
  }
}

function playHeartbeat({ time, step, chord, output }: LayerStep): void {
  if (!HEARTBEAT_STEPS.includes(step)) {
    return
  }

  const loudness = step === 0 ? 0.14 : 0.09

  timpani(time, bassRoot(chord), loudness, output)
}
