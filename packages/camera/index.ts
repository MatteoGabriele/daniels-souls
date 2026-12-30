import { clamp, type Point } from '../math/index.ts'

/** The top left corner of the visible part of the world. */
export type View = Point

/** The lowest and the highest position of the camera. */
export type Range = [min: number, max: number]

export interface Zone {
  left: number
  right: number
}

/** The part of the view where the target moves and the camera stays still. */
export interface FreeZone {
  /** The left edge of the zone, as a share of the view width. */
  left: number
  /** The right edge of the zone, as a share of the view width. */
  right: number
}

/** Returns the camera range that shows only the zone. A zone smaller than the view stays in the center. */
export function rangeOf({ left, right }: Zone, viewWidth: number): Range {
  const spare = right - left - viewWidth

  if (spare < 0) {
    return [left + spare / 2, left + spare / 2]
  }

  return [left, left + spare]
}

/** Returns the camera position that keeps the target in the free zone of the view. */
export function followTarget(
  camera: number,
  target: number,
  viewWidth: number,
  zone: FreeZone,
): number {
  const freeLeft = viewWidth * zone.left
  const freeRight = viewWidth * zone.right

  if (target - camera < freeLeft) {
    return target - freeLeft
  }

  if (target - camera > freeRight) {
    return target - freeRight
  }

  return camera
}

/** Moves the camera by a share of the way to its goal. */
export function easeCamera(camera: number, goal: number, [min, max]: Range, share: number): number {
  return camera + (clamp(goal, min, max) - camera) * share
}

/** Returns a random offset for a camera shake of the given strength, in pixels. */
export function shakeOffset(strength: number): Point {
  const jitter = (): number => {
    if (strength) {
      return (Math.random() * 2 - 1) * strength
    }

    return 0
  }

  return { x: jitter(), y: jitter() * 0.5 }
}
