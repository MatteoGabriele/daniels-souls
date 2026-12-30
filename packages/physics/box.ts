import type { Box } from '../math/index.ts'

interface Standing {
  x: number
  y: number
  width: number
  height: number
}

/** Returns the box of a body. The x is the center of the body and the y is its feet. */
export function boxOf({ x, y, width, height }: Standing): Box {
  return { left: x - width / 2, top: y - height, right: x + width / 2, bottom: y }
}

export function overlaps(a: Box, b: Box): boolean {
  return a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top
}
