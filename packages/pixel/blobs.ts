import { clamp } from '../math/index.ts'
import { context2d, createCanvas } from './canvas.ts'

/** An ellipse with a round surface. */
export interface Blob {
  x: number
  y: number
  rx: number
  ry: number
}

export interface BlobShape {
  solid: readonly Blob[]
  holes?: readonly Blob[]
  /** The colors from dark to light. */
  ramp: readonly string[]
  outline: string
}

const LIGHT = { x: -0.42, y: -0.9 }
const STEP = 0.75

function depthIn({ x, y, rx, ry }: Blob, px: number, py: number): number {
  const across = (px - x) / rx
  const down = (py - y) / ry

  return 1 - across ** 2 - down ** 2
}

function heightAt({ solid, holes = [] }: BlobShape, x: number, y: number): number {
  const isInHole = holes.some((hole) => depthIn(hole, x, y) > 0)

  if (isInHole) {
    return 0
  }

  const depths = solid.map((blob) => depthIn(blob, x, y))

  return Math.sqrt(Math.max(0, ...depths))
}

/** Draws a round shape with a light from the top left. The flat color replaces all the tones. */
export function bakeBlobs(
  shape: BlobShape,
  size: number,
  angle = 0,
  flat?: string,
): HTMLCanvasElement {
  const canvas = createCanvas(size * 2, size * 2)
  const ctx = context2d(canvas)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)

  const height = (px: number, py: number): number =>
    heightAt(shape, px * cos + py * sin, py * cos - px * sin)

  const isOutline = (px: number, py: number): boolean => {
    return (
      height(px - 1, py) > 0 ||
      height(px + 1, py) > 0 ||
      height(px, py - 1) > 0 ||
      height(px, py + 1) > 0
    )
  }

  function toneAt(px: number, py: number, here: number): string {
    const across = (height(px - STEP, py) - height(px + STEP, py)) * LIGHT.x
    const down = (height(px, py - STEP) - height(px, py + STEP)) * LIGHT.y
    const tone = clamp(0.42 + here * 0.16 + (across + down) * 1.3, 0, 0.999)

    return shape.ramp[Math.floor(tone * shape.ramp.length)] ?? shape.outline
  }

  for (let py = -size; py < size; py++) {
    for (let px = -size; px < size; px++) {
      const here = height(px, py)

      if (here <= 0 && !isOutline(px, py)) {
        continue
      }

      const shapeColor = here > 0 ? toneAt(px, py, here) : shape.outline

      ctx.fillStyle = flat ?? shapeColor
      ctx.fillRect(px + size, py + size, 1, 1)
    }
  }

  return canvas
}
