import {
  bowedBass,
  brassStab,
  cello,
  choirChant,
  chordFor,
  chordLadder,
  type ChordName,
  horn,
  lowRoot,
  midiToFrequency,
  noise,
  type Phrase,
  playBell,
  STEPS_PER_BAR,
  timpani,
  tone,
} from '#engine/audio'
import { type SongPosition } from './song'
import { playVoiceLayers } from './voiceLayers'

export const HYMN_STEP = 60 / 132 / 4

export const HYMN_BARS: ChordName[] = [
  'Em',
  'F',
  'Em',
  'D',
  'C',
  'F',
  'B',
  'B',
  'Am',
  'Em',
  'Am',
  'Em',
  'C',
  'D',
  'F',
  'B7',
]

const MELODY: Phrase[] = [
  [
    [0, 64, 8],
    [8, 66, 4],
    [12, 67, 4],
  ],
  [
    [0, 69, 8],
    [8, 67, 4],
    [12, 65, 4],
  ],
  [
    [0, 64, 12],
    [12, 59, 4],
  ],
  [
    [0, 62, 8],
    [8, 57, 8],
  ],
  [
    [0, 60, 4],
    [4, 64, 4],
    [8, 67, 8],
  ],
  [
    [0, 69, 8],
    [8, 65, 8],
  ],
  [
    [0, 66, 8],
    [8, 63, 8],
  ],
  [[0, 59, 16]],
  [
    [0, 57, 4],
    [4, 60, 4],
    [8, 64, 8],
  ],
  [
    [0, 67, 8],
    [8, 64, 8],
  ],
  [
    [0, 69, 8],
    [8, 67, 4],
    [12, 64, 4],
  ],
  [
    [0, 67, 12],
    [12, 66, 4],
  ],
  [
    [0, 64, 8],
    [8, 67, 8],
  ],
  [
    [0, 66, 8],
    [8, 69, 8],
  ],
  [
    [0, 69, 6],
    [6, 65, 2],
    [8, 60, 8],
  ],
  [
    [0, 63, 8],
    [8, 66, 4],
    [12, 63, 4],
  ],
]

const OSTINATO = [0, 0, 1, 0, 0, 1, 0, 2, 0, 0, 1, 0, 2, 1, 0, 1]
const OSTINATO_INTERVALS = [12, 19, 24]
const ACCENTS = [0, 3, 6, 8, 11, 14]
const STAB_STEPS = [0, 3, 6]
const HOLD_FROM = 8
const ROLL_BARS = [7, 15]
const TOLL_BARS = [0, 8]
const LEAD_IN_FROM = 8
const BAR_LENGTH = HYMN_STEP * STEPS_PER_BAR

export function playHymnSong(time: number, position: SongPosition): void {
  const { step, bar, voiceLevel, output, echo, hall } = position
  const chord = chordFor(HYMN_BARS, bar)
  const root = lowRoot(chord)

  playVoiceLayers({ time, step, chord, level: voiceLevel, stepLength: HYMN_STEP, output, echo })

  if (step === 0) {
    bowedBass(time, root, BAR_LENGTH * 0.97, 0.12, output)
  }

  playOstinato(time, step, root, output)
  playBrass(time, step, bar, chord, hall)

  if (step % 8 === 0) {
    choirChant(time, chordLadder(chord, 52, 67).slice(-3), HYMN_STEP * 7.5, 0.016, hall)
  }

  playDrums(time, step, bar, chord, root, output, hall)
  playMelody(time, bar, step, voiceLevel >= 0.75, hall)
}

function playOstinato(time: number, step: number, root: number, output?: AudioNode): void {
  const frequency = midiToFrequency(root + (OSTINATO_INTERVALS[OSTINATO[step] ?? 0] ?? 12))
  const volume = ACCENTS.includes(step) ? 0.05 : 0.02

  tone(0.25, frequency, frequency, time, HYMN_STEP * 0.9, volume, output, { hold: 0.5 })
}

function playBrass(
  time: number,
  step: number,
  bar: number,
  chord: readonly number[],
  hall?: AudioNode,
): void {
  if (bar < HOLD_FROM && STAB_STEPS.includes(step)) {
    brassStab(time, chord.slice(1, 4), HYMN_STEP * 2, 0.028, hall)
  }

  if (bar >= HOLD_FROM && step === 0) {
    brassStab(time, chord.slice(1), BAR_LENGTH * 0.95, 0.012, hall)
  }
}

function playDrums(
  time: number,
  step: number,
  bar: number,
  chord: readonly number[],
  root: number,
  output?: AudioNode,
  hall?: AudioNode,
): void {
  if (step === 0 || step === 8) {
    const loudness = step === 0 ? 0.3 : 0.22

    timpani(time, root, loudness, output)
  }

  if (ROLL_BARS.includes(bar) && step >= 8) {
    timpani(time, root, 0.06 + (step - 8) * 0.025, output)
    noise(time, HYMN_STEP, 0.004 + (step - 8) * 0.004, false, hall)
  }

  if (step === 0 && TOLL_BARS.includes(bar)) {
    noise(time, 1.2, 0.05, false, hall)
    playBell(time, chord, hall, 0.07)
  }
}

function playMelody(
  time: number,
  bar: number,
  step: number,
  octaveDouble: boolean,
  hall?: AudioNode,
): void {
  for (const [noteStep, note, length] of MELODY[bar] ?? []) {
    if (noteStep !== step) {
      continue
    }

    horn(time, note, HYMN_STEP * length, 0.1, hall)

    if (octaveDouble) {
      cello(time, note - 12, HYMN_STEP * length, 0.06, hall)
    }
  }
}

export function playHymnLeadIn(
  time: number,
  step: number,
  output?: AudioNode,
  hall?: AudioNode,
): void {
  if (step < LEAD_IN_FROM) {
    return
  }

  const root = lowRoot(chordFor(HYMN_BARS, 0))

  timpani(time, root, 0.06 + (step - LEAD_IN_FROM) * 0.025, output)
  noise(time, HYMN_STEP * 2, 0.004 + (step - LEAD_IN_FROM) * 0.004, false, hall)
}
