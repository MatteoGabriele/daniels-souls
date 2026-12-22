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
export type Phrase = [step: number, note: number, length: number][]

export interface SongPosition {
  step: number
  bar: number
  loop: number
  bossBeat: boolean
  voiceLevel: number
  output?: AudioNode
  echo?: AudioNode
  hall?: AudioNode
}

export function chordFor(bars: ChordName[], bar: number): readonly number[] {
  const index = ((bar % bars.length) + bars.length) % bars.length
  return CHORDS[bars[index] ?? 'Em']
}

export function bassRoot(chord: readonly number[]): number {
  return 36 + (((chord[0] ?? 40) - 36) % 12)
}
