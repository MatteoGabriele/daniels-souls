import { drawText } from '#engine/pixel'
import { createCanvas } from '../backdrop'
import { INK, isWithin, PAPER, RED, type Spot, type Tone } from './faces'

export interface Label {
  lines: string[]
  isStamp?: boolean
}

interface Print {
  width: number
  height: number
  isInk: (x: number, y: number) => boolean
}

const LINE = 6
const LETTER = 5
const SLIP = { width: 5, height: 3 }

const NAME = {
  width: 8,
  height: 4,
  words: [
    { at: 1, width: 2 },
    { at: 4, width: 3 },
  ],
}

const prints = new Map<string, Print>()

export const NPM: Label = { lines: ['NPM'] }

function printOf(lines: string[]): Print {
  const key = lines.join('\n')
  const known = prints.get(key)

  if (known) {
    return known
  }

  const [canvas, ctx] = createCanvas(64, lines.length * LINE)

  lines.forEach((line, i) => drawText(ctx, line, 0, i * LINE, '#ffffff'))

  const { data } = ctx.getImageData(0, 0, canvas.width, canvas.height)

  const isInk = (x: number, y: number) =>
    x >= 0 && x < canvas.width && (data[(y * canvas.width + x) * 4 + 3] ?? 0) > 0

  const isEmpty = (x: number, line: number) => {
    for (let y = 0; y < LETTER; y++) {
      if (isInk(x, line * LINE + y)) {
        return false
      }
    }

    return true
  }

  const ends = lines.map((_, line) => {
    let end = canvas.width

    while (end > 0 && isEmpty(end - 1, line)) {
      end--
    }

    return end
  })

  const width = Math.max(...ends)

  const print = {
    width,
    height: lines.length * LINE - 1,

    isInk: (x: number, y: number) =>
      isInk(x - Math.floor((width - (ends[Math.floor(y / LINE)] ?? 0)) / 2), y),
  }

  prints.set(key, print)

  return print
}

export function labelSize({ lines }: Label): { width: number; height: number } {
  const { width, height } = printOf(lines)

  return { width: width + 2, height: height + 2 }
}

export function labelTone(
  spot: Spot,
  { lines, isStamp = false }: Label,
  seat: number,
): Tone | null {
  const { width, height, isInk } = printOf(lines)
  const left = Math.floor((spot.width - width - 2) * seat)
  const top = Math.max(0, Math.floor(spot.height - height - 3))

  if (spot.side !== 'front' || !isWithin(spot, left, top, width + 2, height + 2)) {
    return null
  }

  const printed = isInk(Math.floor(spot.u - left) - 1, Math.floor(spot.v - top) - 1)

  if (isStamp) {
    return printed ? { ramp: INK, shift: 0 } : null
  }

  return printed ? { ramp: RED, shift: 0 } : { ramp: PAPER, shift: 0 }
}

export function slipTone(spot: Spot): Tone | null {
  const left = spot.width - SLIP.width - 1
  const top = spot.height - SLIP.height - 2

  if (spot.side !== 'front' || !isWithin(spot, left, top, SLIP.width, SLIP.height)) {
    return null
  }

  const isRedStripe = isWithin(spot, left + 1, top + 1, SLIP.width - 2, 1)
  const ramp = isRedStripe ? RED : PAPER

  return { ramp, shift: 0 }
}

export function nameTone(spot: Spot): Tone | null {
  const left = Math.floor((spot.width - NAME.width) / 2)
  const top = spot.height - NAME.height - 2

  if (spot.side !== 'front' || !isWithin(spot, left, top, NAME.width, NAME.height)) {
    return null
  }

  const isPrinted = NAME.words.some(({ at, width }) => isWithin(spot, left + at, top + 1, width, 2))

  return { ramp: isPrinted ? INK : PAPER, shift: 0 }
}
