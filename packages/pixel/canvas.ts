export function context2d(canvas: HTMLCanvasElement): CanvasRenderingContext2D {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    throw new Error('Canvas 2D context is not available.')
  }

  return ctx
}

/** Returns an empty canvas and its context. */
export function createCanvas(
  width: number,
  height: number,
): [canvas: HTMLCanvasElement, ctx: CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas')

  canvas.width = width
  canvas.height = height

  return [canvas, context2d(canvas)]
}
