import type { Painting, Rgba } from './painting.ts'

const isSameColor = (a: Rgba, b: Rgba | null): boolean =>
  b !== null && a.every((value, channel) => value === b[channel])

const brightness = ([red, green, blue]: Rgba): number =>
  (red * 0.299 + green * 0.587 + blue * 0.114) / 255

/** Checks that the painting has no square of one color that is larger than the limit. */
export function checkFlatAreas({ width, height, at }: Painting, maxSize: number): string[] {
  let largest = { size: 0, x: 0, y: 0 }
  let above: number[] = []

  for (let y = 0; y < height; y++) {
    const sizes: number[] = []

    for (let x = 0; x < width; x++) {
      const color = at(x, y)

      const hasSameNeighbors =
        color &&
        isSameColor(color, at(x - 1, y)) &&
        isSameColor(color, at(x, y - 1)) &&
        isSameColor(color, at(x - 1, y - 1))

      let inner: number

      if (hasSameNeighbors) {
        inner = Math.min(sizes[x - 1] ?? 0, above[x] ?? 0, above[x - 1] ?? 0)
      } else {
        inner = 0
      }

      const size = color ? inner + 1 : 0

      sizes.push(size)

      if (size > largest.size) {
        largest = { size, x: x - size + 1, y: y - size + 1 }
      }
    }

    above = sizes
  }

  if (largest.size <= maxSize) {
    return []
  }

  return [
    `The square at ${largest.x}, ${largest.y} has ${largest.size} × ${largest.size} px in one color. The limit is ${maxSize}.`,
  ]
}

/** Checks that the average brightness of a surface stays near its main color. Brightness goes from 0 to 1. */
export function checkTones(painting: Painting, main: Rgba, maxDifference = 0.08): string[] {
  const values: number[] = []

  for (let y = 0; y < painting.height; y++) {
    for (let x = 0; x < painting.width; x++) {
      const color = painting.at(x, y)

      if (color) {
        values.push(brightness(color))
      }
    }
  }

  if (!values.length) {
    return ['The painting is empty.']
  }

  const average = values.reduce((sum, value) => sum + value, 0) / values.length
  const difference = average - brightness(main)

  if (Math.abs(difference) <= maxDifference) {
    return []
  }

  const verdict = difference > 0 ? 'brighter' : 'darker'

  return [`The surface is ${Math.abs(difference).toFixed(2)} ${verdict} than its main color.`]
}
