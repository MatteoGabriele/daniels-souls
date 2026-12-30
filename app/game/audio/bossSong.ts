import {
  brassStab,
  cello,
  choirChant,
  chordFor,
  chordLadder,
  type ChordName,
  horn,
  kick,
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

export const BOSS_STEP = 60 / 148 / 4

export const BOSS_BARS: ChordName[] = ['Em', 'F', 'Em', 'F', 'C', 'B', 'Am', 'B7']

const MELODY: Phrase[] = [
  [
    [0, 52, 6],
    [6, 53, 2],
    [8, 55, 8],
  ],
  [
    [0, 57, 8],
    [8, 55, 4],
    [12, 53, 4],
  ],
  [
    [0, 52, 12],
    [12, 47, 4],
  ],
  [
    [0, 48, 8],
    [8, 53, 8],
  ],
  [
    [0, 55, 4],
    [4, 60, 4],
    [8, 64, 8],
  ],
  [
    [0, 63, 8],
    [8, 59, 8],
  ],
  [
    [0, 60, 6],
    [6, 59, 2],
    [8, 57, 8],
  ],
  [
    [0, 59, 8],
    [8, 54, 4],
    [12, 51, 4],
  ],
]

const GALLOP = [12, 0, 0, 12, 0, 0, 12, 0, 12, 0, 0, 12, 0, 0, 7, 0]
const ACCENTS = [0, 3, 6, 8, 11, 14]
const STABS = [0, 3, 6, 10]
const KICKS = [0, 6, 8, 14]
const SNARES = [4, 12]
const TOLL_BARS = [0, 4]
const FILL_BAR = 7
const BAR_LENGTH = BOSS_STEP * STEPS_PER_BAR

export function playBossSong(time: number, position: SongPosition): void {
  const { step, bar, voiceLevel, output, echo, hall } = position
  const chord = chordFor(BOSS_BARS, bar)
  const root = lowRoot(chord)

  playVoiceLayers({ time, step, chord, level: voiceLevel, stepLength: BOSS_STEP, output, echo })
  playGallop(time, step, root, output)
  playDrums(time, step, bar % BOSS_BARS.length, chord, root, output, hall)

  if (STABS.includes(step)) {
    brassStab(time, chord.slice(1, 4), BOSS_STEP * 2, 0.03, hall)
  }

  if (step === 0) {
    choirChant(time, chordLadder(chord, 52, 67).slice(-3), BAR_LENGTH * 0.95, 0.018, hall)
  }

  playMelody(time, bar % BOSS_BARS.length, step, hall)
}

function playGallop(time: number, step: number, root: number, output?: AudioNode): void {
  const frequency = midiToFrequency(root + (GALLOP[step] ?? 0))
  const volume = ACCENTS.includes(step) ? 0.06 : 0.025

  tone(0.25, frequency, frequency, time, BOSS_STEP * 0.8, volume, output, { hold: 0.4 })

  if (step % 4 === 0) {
    tone(
      'triangle',
      midiToFrequency(root),
      midiToFrequency(root),
      time,
      BOSS_STEP * 3.5,
      0.1,
      output,
      { hold: 0.6 },
    )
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
  if (step % 4 === 0) {
    const loudness = step === 0 ? 0.28 : 0.2

    timpani(time, root, loudness, output)
  }

  if (KICKS.includes(step)) {
    kick(time, output, 0.35)
  }

  if (SNARES.includes(step)) {
    noise(time, BOSS_STEP * 1.5, 0.035, false, hall)
  }

  if (bar === FILL_BAR && step >= 12) {
    timpani(time, root, 0.1 + (step - 12) * 0.04, output)
  }

  if (step === 0 && TOLL_BARS.includes(bar)) {
    playBell(time, chord, hall, 0.06)
  }
}

function playMelody(time: number, bar: number, step: number, hall?: AudioNode): void {
  for (const [noteStep, note, length] of MELODY[bar] ?? []) {
    if (noteStep !== step) {
      continue
    }

    horn(time, note + 12, BOSS_STEP * length, 0.08, hall)
    cello(time, note, BOSS_STEP * length, 0.07, hall)
  }
}
