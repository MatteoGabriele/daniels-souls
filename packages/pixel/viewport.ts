import { clamp } from '../math/index.ts'

export interface ViewportOptions {
  height: number
  minWidth: number
  maxWidth: number
}

export interface Viewport {
  readonly width: number
  readonly height: number
  /** Changes the width to fit a screen with the given width / height. */
  fit: (aspect: number) => void
}

/** Creates a view with a fixed height. Its width follows the screen and is always an even number. */
export function createViewport({ height, minWidth, maxWidth }: ViewportOptions): Viewport {
  let width = minWidth

  function fit(aspect: number): void {
    width = clamp(Math.round((height * aspect) / 2) * 2, minWidth, maxWidth)
  }

  return {
    get width() {
      return width
    },

    height,
    fit,
  }
}
