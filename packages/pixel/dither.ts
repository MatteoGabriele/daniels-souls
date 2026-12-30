const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

/**
 * Returns the dither of a pixel, from -0.5 to 0.5. The pattern repeats every 4 pixels.
 * Add it to a smooth value before you round the value to a few steps.
 */
export function ditherAt(x: number, y: number): number {
  const cell = (y & 3) * 4 + (x & 3)
  const level = BAYER[cell] ?? 0

  return level / 16 - 0.5
}
