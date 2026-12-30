import { clamp } from '#engine/math'

export type Slope = [x: number, height: number][]

interface DroppedBox {
  x: number
  rise: number
  width: number
  height: number
  tilt: number
}

const DROPS = 900
const TRIES = 7
const MAX_TILT = 0.17
const LEVEL = 0.07
const LID = 3

export function dropBoxes(
  slope: Slope,
  room: number,
  random: () => number,
): { boxes: DroppedBox[]; surface: number[] } {
  const start = slope[0]?.[0] ?? 0
  const end = slope.at(-1)?.[0] ?? 0
  const surface = new Array<number>(Math.ceil(end)).fill(0)
  const boxes: DroppedBox[] = []

  for (let i = 0; i < DROPS; i++) {
    const width = 10 + Math.floor(random() ** 0.8 * 13)
    const height = Math.round(clamp(width * (0.5 + random() * 0.3), 7, 14))

    const box = lowestSpot(
      surface,
      () => start + Math.floor(random() * (end - start - width)),
      width,
      height,
    )

    const isAboveSlope = box.rise + height * 0.6 > heightAt(slope, box.x + width / 2)
    const isAboveRoom = box.rise + height + LID > room

    if (isAboveSlope || isAboveRoom) {
      continue
    }

    boxes.push(box)
    raise(surface, box)
  }

  return { boxes, surface }
}

function lowestSpot(
  surface: number[],
  pickX: () => number,
  width: number,
  height: number,
): DroppedBox {
  let best = settle(surface, pickX(), width, height)

  for (let i = 1; i < TRIES; i++) {
    const next = settle(surface, pickX(), width, height)

    if (next.rise + Math.abs(next.tilt) * width < best.rise + Math.abs(best.tilt) * width) {
      best = next
    }
  }

  return best
}

function settle(surface: number[], x: number, width: number, height: number): DroppedBox {
  const third = Math.ceil(width / 3)
  const left = Math.max(...surface.slice(x, x + third))
  const middle = Math.max(...surface.slice(x + third, x + width - third))
  const right = Math.max(...surface.slice(x + width - third, x + width))
  const lean = Math.atan2(right - left, width - third)
  const tilt = Math.abs(lean) < LEVEL ? 0 : clamp(lean, -MAX_TILT, MAX_TILT)
  const low = tilt === 0 ? Math.max(left, right) : Math.min(left, right)

  return {
    x,
    rise: Math.max(low, middle - (Math.abs(Math.sin(tilt)) * width) / 2),
    width,
    height,
    tilt,
  }
}

function raise(surface: number[], { x, rise, width, height, tilt }: DroppedBox): void {
  const lift = (Math.abs(Math.sin(tilt)) * width) / 2

  for (let i = 0; i < width; i++) {
    const slant = Math.sin(tilt) * (i - width / 2)
    const top = rise + lift + slant + height * Math.cos(tilt)

    surface[x + i] = Math.max(surface[x + i] ?? 0, top)
  }
}

function heightAt(slope: Slope, x: number): number {
  const next = slope.findIndex(([at]) => at > x)
  const to = slope[next] ?? slope.at(-1)
  const from = slope[next - 1] ?? to

  if (!from || !to) {
    return 0
  }

  if (from === to) {
    return to[1]
  }

  const [fromX, fromHeight] = from
  const [toX, toHeight] = to

  return fromHeight + ((toHeight - fromHeight) * (x - fromX)) / (toX - fromX)
}
