/** The MIDI notes of each chord, from the lowest. */
export const CHORDS = {
  Em: [40, 55, 59, 64, 67],
  E: [40, 56, 59, 64, 68],
  G: [43, 55, 59, 62, 67],
  D: [38, 50, 57, 62, 66],
  B: [35, 47, 54, 59, 63],
  C: [48, 55, 60, 64, 67],
  F: [41, 53, 57, 60, 65],
  Am: [45, 57, 60, 64, 69],
  B7: [47, 59, 63, 66, 69],
} as const

export type ChordName = keyof typeof CHORDS
/** The notes of one bar. The step and the length are in sixteenth notes. */
export type Phrase = [step: number, note: number, length: number][]

/** Returns the chord of a bar. The bars repeat. */
export function chordFor(bars: readonly ChordName[], bar: number): readonly number[] {
  const index = ((bar % bars.length) + bars.length) % bars.length

  return CHORDS[bars[index] ?? 'Em']
}

/** Moves the root of the chord to the octave from C2. */
export function bassRoot(chord: readonly number[]): number {
  return 36 + (((chord[0] ?? 40) - 36) % 12)
}

/** Moves the root of the chord to the octave from B1. */
export function lowRoot(chord: readonly number[]): number {
  return 35 + (((chord[0] ?? 40) - 35) % 12)
}

/** Returns the notes of the chord in all octaves, from the low note to the high note. */
export function chordLadder(chord: readonly number[], low: number, high: number): number[] {
  const pitchClasses = new Set(chord.map((note) => note % 12))
  const ladder: number[] = []

  for (let note = low; note <= high; note++) {
    if (pitchClasses.has(note % 12)) {
      ladder.push(note)
    }
  }

  return ladder
}
