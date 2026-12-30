import { boundsOf, type Painting } from './painting.ts'

export interface HeightOptions {
  /** The real height of the thing, in meters. */
  meters: number
  pixelsPerMeter: number
  /** The permitted difference, as a share of the height. */
  tolerance?: number
}

/** Checks the height of a thing against its height in the real world. */
export function checkHeight(
  painting: Painting,
  { meters, pixelsPerMeter, tolerance = 0.15 }: HeightOptions,
): string[] {
  const bounds = boundsOf(painting)

  if (!bounds) {
    return ['The painting is empty.']
  }

  const height = bounds.bottom - bounds.top + 1
  const expected = meters * pixelsPerMeter

  if (Math.abs(height - expected) <= expected * tolerance) {
    return []
  }

  return [
    `The thing is ${height} px high. A height of ${meters} m is about ${Math.round(expected)} px.`,
  ]
}

/** Checks that the drawing uses only whole pixels. */
export function checkPixelSize({ misfits }: Painting): string[] {
  return misfits.map((rect) => `The rectangle ${rect} does not fit the pixel grid.`)
}

/** Checks that the rows have one length and that each character has a color. A dot or a space is transparent. */
export function checkSprite(
  rows: readonly string[],
  palette: Readonly<Record<string, string>>,
): string[] {
  const width = rows[0]?.length ?? 0

  const ragged = rows.flatMap((row, index) =>
    row.length === width ? [] : [`Row ${index} has ${row.length} characters, not ${width}.`],
  )

  const usedChars = new Set(rows.join(''))

  const unknown = [...usedChars].filter((char) => {
    const isEmpty = char === '.' || char === ' '

    return !isEmpty && !palette[char]
  })

  return [...ragged, ...unknown.map((char) => `The palette has no color for "${char}".`)]
}
