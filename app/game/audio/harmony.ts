export function chordLadder(chord: readonly number[], low: number, high: number): number[] {
  const pitchClasses = new Set(chord.map((note) => note % 12))
  const ladder: number[] = []
  for (let note = low; note <= high; note++) if (pitchClasses.has(note % 12)) ladder.push(note)
  return ladder
}
