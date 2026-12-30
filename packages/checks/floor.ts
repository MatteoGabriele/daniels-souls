import { boundsOf, type Painting } from './painting.ts'

export interface FloorOptions {
  /** The first row of the floor. The thing stands on the row above it. */
  floor: number
  /** True for a thing with a flat bottom, like a box. Its whole bottom edge must touch the floor. */
  isFlat?: boolean
}

/** Checks that a thing stands on the floor: not above it, not below it, and with no corner in the air. */
export function checkFloorContact(
  painting: Painting,
  { floor, isFlat = false }: FloorOptions,
): string[] {
  const bounds = boundsOf(painting)

  if (!bounds) {
    return ['The painting is empty.']
  }

  const { left, right, bottom } = bounds
  const lowest = floor - 1

  if (bottom > lowest) {
    return [`The thing goes ${bottom - lowest} px below the floor.`]
  }

  if (bottom < lowest) {
    return [`The thing hangs ${lowest - bottom} px above the floor.`]
  }

  if (!isFlat) {
    return []
  }

  const columns = Array.from({ length: right - left + 1 }, (_, index) => left + index)
  const hanging = columns.filter((x) => !painting.at(x, lowest))

  if (hanging.length > 0) {
    return [`The bottom edge hangs in the air at x ${hanging.join(', ')}.`]
  }

  return []
}
