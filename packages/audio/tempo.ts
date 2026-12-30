export const STEPS_PER_BAR = 16

/** Returns the length of a sixteenth note, in seconds. */
export function stepLength(beatsPerMinute: number): number {
  return 60 / beatsPerMinute / 4
}
