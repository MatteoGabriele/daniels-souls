export interface Size {
  width: number
  height: number
}

export interface Spot {
  left: number
  top: number
}

const SAFE_X = 0.06
const SAFE_Y = 0.1
const GAP = 0.01

export function fitLabel(anchor: Spot, label: Size, area: Size): Spot {
  const minLeft = area.width * SAFE_X
  const maxLeft = area.width * (1 - SAFE_X) - label.width
  const minTop = area.height * SAFE_Y
  const maxTop = area.height * (1 - SAFE_Y) - label.height
  const gap = area.width * GAP

  const spots: Spot[] = [
    { left: anchor.left - label.width / 2, top: anchor.top - label.height },
    { left: anchor.left + gap, top: anchor.top - label.height / 2 },
    { left: anchor.left - gap - label.width, top: anchor.top - label.height / 2 },
    { left: anchor.left - label.width / 2, top: anchor.top + gap },
  ]

  const fits = (spot: Spot) =>
    spot.top >= minTop && spot.top <= maxTop && spot.left >= minLeft && spot.left <= maxLeft

  const verticalFits = (spot: Spot) => spot.top >= minTop && spot.top <= maxTop
  const best = spots.find(fits) ?? spots.find(verticalFits) ?? spots[0]

  return {
    left: clamp(best?.left ?? anchor.left, minLeft, maxLeft),
    top: clamp(best?.top ?? anchor.top, minTop, maxTop),
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), Math.max(min, max))
}
