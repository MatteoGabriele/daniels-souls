import { kick, midiToFrequency, noise, type Phrase, STEPS_PER_BAR, tone } from '#engine/audio'

export const PARTY_STEP = 60 / 108 / 4

const CHORDS = {
  C: [36, 60, 64, 67],
  F: [41, 60, 65, 69],
  G: [43, 59, 62, 67],
  Am: [45, 60, 64, 69],
  Dm: [38, 57, 62, 65],
} as const

const BARS: (keyof typeof CHORDS)[] = [
  'C',
  'F',
  'C',
  'G',
  'C',
  'F',
  'Dm',
  'C',
  'Am',
  'G',
  'F',
  'C',
  'Dm',
  'F',
  'G',
  'G',
]

const MELODY: Phrase[] = [
  [
    [0, 64, 3],
    [3, 67, 3],
    [6, 64, 2],
    [10, 60, 2],
    [12, 62, 4],
  ],
  [
    [0, 65, 3],
    [3, 69, 3],
    [6, 65, 4],
    [12, 64, 2],
    [14, 62, 2],
  ],
  [
    [0, 64, 3],
    [3, 60, 3],
    [6, 64, 6],
  ],
  [
    [2, 62, 2],
    [4, 64, 2],
    [6, 62, 4],
    [10, 59, 6],
  ],
  [
    [0, 64, 3],
    [3, 67, 3],
    [6, 64, 2],
    [10, 67, 2],
    [12, 69, 4],
  ],
  [
    [0, 69, 3],
    [3, 65, 3],
    [6, 60, 4],
    [12, 62, 2],
    [14, 64, 2],
  ],
  [
    [0, 65, 3],
    [3, 62, 3],
    [6, 65, 2],
    [8, 64, 4],
    [12, 62, 4],
  ],
  [[0, 60, 8]],
  [
    [2, 64, 2],
    [4, 64, 2],
    [6, 69, 4],
    [10, 67, 2],
    [12, 64, 4],
  ],
  [
    [2, 62, 2],
    [4, 62, 2],
    [6, 67, 4],
    [10, 64, 2],
    [12, 62, 4],
  ],
  [
    [2, 60, 2],
    [4, 60, 2],
    [6, 65, 4],
    [10, 64, 2],
    [12, 60, 4],
  ],
  [
    [0, 64, 6],
    [8, 67, 6],
  ],
  [
    [2, 65, 2],
    [4, 65, 2],
    [6, 69, 4],
    [10, 65, 2],
    [12, 62, 4],
  ],
  [
    [0, 60, 3],
    [3, 65, 3],
    [6, 69, 8],
  ],
  [
    [0, 67, 3],
    [3, 65, 3],
    [6, 62, 2],
    [8, 59, 4],
    [12, 62, 4],
  ],
  [
    [0, 62, 8],
    [10, 59, 2],
    [12, 62, 2],
    [14, 64, 2],
  ],
]

const BASS = [
  [0, 0],
  [6, 7],
  [8, 0],
  [14, 7],
] as const

const STRUMS = [2, 6, 10, 14]
const WOODBLOCK = [0, 3, 6, 10, 12]
const WORN_TAPE = { depth: 0.007, rate: 0.35 }

const tapeSpeed = (time: number) =>
  1 + Math.sin(time * WORN_TAPE.rate * Math.PI * 2) * WORN_TAPE.depth

export function playPartyStep(time: number, position: number, output: AudioNode): void {
  const step = position % STEPS_PER_BAR
  const bar = Math.floor(position / STEPS_PER_BAR) % BARS.length
  const [root, ...strings] = CHORDS[BARS[bar] ?? 'C']
  const speed = tapeSpeed(time)
  const pitch = (note: number) => midiToFrequency(note) * speed

  for (const [at, interval] of BASS) {
    if (at === step) {
      tone(
        'triangle',
        pitch(root + interval),
        pitch(root + interval),
        time,
        PARTY_STEP * 2.5,
        0.2,
        output,
        { hold: 0.3 },
      )
    }
  }

  if (STRUMS.includes(step)) {
    strings.forEach((note, i) =>
      tone(0.25, pitch(note), pitch(note), time + i * 0.012, PARTY_STEP * 1.3, 0.028, output, {
        hold: 0.15,
      }),
    )
  }

  for (const [at, note, length] of MELODY[bar] ?? []) {
    if (at === step) {
      playSteelPan(time, pitch(note), PARTY_STEP * length, output)
    }
  }

  playPercussion(time, step, speed, output)
}

function playSteelPan(time: number, frequency: number, length: number, output: AudioNode): void {
  const wobble = { hold: 0.12, vibrato: frequency * 0.006, vibratoRate: 6 }

  tone('triangle', frequency, frequency, time, length + 0.12, 0.2, output, wobble)

  tone(0.5, frequency * 2, frequency * 2, time, Math.min(length, 0.16), 0.03, output, {
    hold: 0.05,
  })
}

function playPercussion(time: number, step: number, speed: number, output: AudioNode): void {
  if (step % 8 === 0) {
    kick(time, output, 0.3)
  }

  if (step % 2 === 0) {
    const length = step % 4 === 2 ? 0.05 : 0.025

    noise(time, 0.03, length, false, output)
  }

  if (WOODBLOCK.includes(step)) {
    tone('triangle', 840 * speed, 640 * speed, time, 0.04, 0.06, output)
  }
}
