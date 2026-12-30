import {
  bassRoot,
  chordFor,
  chordLadder,
  type ChordName,
  midiToFrequency,
  organ,
  type Phrase,
  playBell,
  STEPS_PER_BAR,
  tone,
} from '#engine/audio'
import { type SongPosition } from './song'
import { STEP } from './tempo'

export const INTRO_BARS: ChordName[] = ['Em', 'C', 'G', 'D', 'Am', 'Em', 'B', 'E']

const MELODY: Phrase[] = [
  [
    [0, 59, 6],
    [6, 64, 2],
    [8, 67, 8],
  ],
  [
    [0, 67, 4],
    [4, 64, 4],
    [8, 60, 8],
  ],
  [
    [0, 62, 6],
    [6, 67, 2],
    [8, 66, 4],
    [12, 67, 4],
  ],
  [
    [0, 69, 12],
    [12, 66, 4],
  ],
  [
    [0, 64, 6],
    [6, 69, 2],
    [8, 67, 4],
    [12, 64, 4],
  ],
  [
    [0, 67, 8],
    [8, 59, 8],
  ],
  [
    [0, 63, 6],
    [6, 66, 2],
    [8, 69, 8],
  ],
  [[0, 68, 16]],
]

const ARPEGGIO_ORDER = [0, 1, 2, 3, 4, 3, 2, 1]
const BAR_LENGTH = STEP * STEPS_PER_BAR
const TOLL_BARS = [0, 4]

export function playOrganBar(time: number, position: SongPosition): void {
  const { step, bar, output, hall } = position
  const chord = chordFor(INTRO_BARS, bar)

  if (step === 0) {
    playChord(time, chord, output)
  }

  if (step === 0 && TOLL_BARS.includes(bar)) {
    const loudness = bar === 0 ? 0.06 : 0.035

    playBell(time, chord, hall, loudness)
  }

  if (step % 2 === 0) {
    playArpeggio(time, step, chord, hall)
  }

  for (const [noteStep, note, length] of MELODY[bar] ?? []) {
    if (noteStep === step) {
      organ(time, [note], STEP * length * 0.96, hall, 0.055)
    }
  }
}

function playChord(time: number, chord: readonly number[], output?: AudioNode): void {
  organ(time, chord.slice(1, 4), BAR_LENGTH * 0.98, output, 0.03)

  const pedal = midiToFrequency(bassRoot(chord))

  tone('triangle', pedal, pedal, time, BAR_LENGTH * 0.98, 0.12, output, { attack: 0.2, hold: 0.85 })
}

function playArpeggio(
  time: number,
  step: number,
  chord: readonly number[],
  hall?: AudioNode,
): void {
  const ladder = chordLadder(chord, 52, 66)
  const note = ladder[ARPEGGIO_ORDER[(step / 2) % ARPEGGIO_ORDER.length] ?? 0] ?? 52
  const frequency = midiToFrequency(note)

  const loudness = step % 8 === 0 ? 0.03 : 0.02

  tone('triangle', frequency, frequency, time, STEP * 1.8, loudness, hall, {
    attack: 0.02,
    hold: 0.4,
  })
}
