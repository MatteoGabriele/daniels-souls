export function looseContact(clock: number): number {
  const phase = clock % 2.8

  if (phase < 1.2) {
    return 0.07
  }

  const dropPhases = [1.26, 1.4, 1.62, 2.5]
  const isDropped = dropPhases.some((at) => phase > at && phase < at + 0.08)

  return isDropped ? 0.07 : 1
}
