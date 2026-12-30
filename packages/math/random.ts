/** Returns a generator that gives the same numbers from 0 to 1 for the same seed. */
export function seededRandom(seed: number): () => number {
  let state = seed

  function nextNumber(): number {
    state = (state * 1664525 + 1013904223) >>> 0

    return state / 4294967296
  }

  return nextNumber
}

/** Returns one number from 0 to 1. The same seed always gives the same number. */
export function noise(seed: number): number {
  const value = Math.sin(seed * 12.9898) * 43758.5453

  return value - Math.floor(value)
}

/** Returns a new random number between two limits on each call. */
export function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min)
}
