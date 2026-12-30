import type { Rgb } from './png.ts'

export interface FrameSize {
  width: number
  height: number
}

/** Puts the frames next to each other, in rows with the given number of columns. */
export function composeSheet(
  frames: readonly (readonly (Rgb | null)[])[],
  { width, height }: FrameSize,
  columns: number,
): (Rgb | null)[] {
  const sheetWidth = width * columns

  const sheet = Array.from<unknown, Rgb | null>(
    { length: sheetWidth * height * Math.ceil(frames.length / columns) },
    () => null,
  )

  frames.forEach((pixels, index) => {
    const left = (index % columns) * width
    const top = Math.floor(index / columns) * height

    pixels.forEach((color, pixel) => {
      sheet[(top + Math.floor(pixel / width)) * sheetWidth + left + (pixel % width)] = color
    })
  })

  return sheet
}
