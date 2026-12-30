import {
  chordLadder,
  createSequencer,
  horn,
  lowRoot,
  midiToFrequency,
  stepLength,
  timpani,
  tone,
  type ChordName,
  type Phrase,
  type Sequencer,
  type SongStep,
} from '#engine/audio'

const BARS: ChordName[] = ['Am', 'F', 'C', 'G', 'Am', 'Em', 'F', 'E']

const MELODY: Phrase[] = [
  [
    [0, 57, 6],
    [6, 60, 2],
    [8, 64, 8],
  ],
  [
    [0, 65, 4],
    [4, 64, 4],
    [8, 60, 8],
  ],
  [
    [0, 64, 8],
    [8, 67, 8],
  ],
  [[0, 62, 12]],
  [
    [0, 60, 4],
    [4, 64, 4],
    [8, 69, 8],
  ],
  [
    [0, 67, 8],
    [8, 64, 8],
  ],
  [
    [0, 65, 6],
    [6, 60, 2],
    [8, 57, 8],
  ],
  [[0, 56, 14]],
]

const ARPEGGIO = [0, 2, 1, 3, 2, 4, 3, 1]

function playStep({
  time,
  step,
  bar,
  chord,
  stepLength: length,
  output,
  echo,
  hall,
}: SongStep<'cellar'>): void {
  if (step === 0) {
    timpani(time, lowRoot(chord), 0.16, output)
  }

  if (step % 2 === 0) {
    const note = chordLadder(chord, 57, 76)[ARPEGGIO[step / 2] ?? 0] ?? 57
    const frequency = midiToFrequency(note)

    tone(0.25, frequency, frequency, time, length * 1.6, 0.03, echo, { hold: 0.3 })
  }

  for (const [start, note, steps] of MELODY[bar] ?? []) {
    if (start === step) {
      horn(time, note, length * steps, 0.06, hall)
    }
  }
}

export const song: Sequencer<'cellar'> = createSequencer({
  sections: { cellar: { bars: BARS, stepLength: stepLength(92) } },
  first: 'cellar',
  volume: 0.4,
  playStep,
})
