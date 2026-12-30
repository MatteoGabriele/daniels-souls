import { fillRect, type Palette } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

const HAIR = { dark: '#2e1e1c', mid: '#43302a', light: '#6a493a' }
const HAIR_HALF = [2, 4, 5, 5, 5, 5, 5, 6, 6, 6, 6, 5]

const FACE = [
  '     ',
  '     ',
  '  l  ',
  ' lll ',
  'lfffs',
  'bbfbb',
  'LRfLR',
  'fflfs',
  'ffsfs',
  'fmmms',
  'fooos',
  'ffmfs',
  'fmmms',
  ' mmm ',
  '  m  ',
]

const FACE_HALF = 2
const CHIN_HALF = 5

const FACE_COLORS: Palette = {
  l: '#f6c8a0',
  f: '#e8b088',
  s: '#c08860',
  b: '#8a5a40',
  m: HAIR.dark,
}

const EYE = { white: '#fff6ea', pupil: '#140c10' }

const LOCK = [
  [-1, 3],
  [-2, 4],
  [-2, 3],
  [-1, 3],
  [-2, 3],
  [-1, 2],
  [-1, 1],
] as const

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle))

function faceColor(cell: string, open: boolean, gaze: -1 | 1 | null): string | undefined {
  if (cell === 'o') {
    return open ? '#7a2430' : '#fff6ea'
  }

  if (cell === 'L') {
    return gaze === 1 ? EYE.white : EYE.pupil
  }

  if (cell === 'R') {
    return gaze === 1 ? EYE.pupil : EYE.white
  }

  return FACE_COLORS[cell]
}

function hairColor(around: number, row: number): string {
  const curl = (Math.round(around * 5) * 3 + row * 5 + 200) % 7

  if (curl === 0) {
    return HAIR.light
  }

  if (curl < 3) {
    return HAIR.mid
  }

  return HAIR.dark
}

export function drawHead(
  ctx: Ctx,
  x: number,
  top: number,
  angle: number,
  open: boolean,
  gaze: -1 | 1 | null,
): void {
  FACE.forEach((cells, row) => {
    const hair = HAIR_HALF[row]
    const half = hair ?? CHIN_HALF

    for (let dx = -half; dx <= half; dx++) {
      const around = wrap(Math.asin(dx / (half + 0.5)) - angle)
      const col = Math.round(Math.sin(around) * (half + 0.5))

      const isOnFace = Math.cos(around) > 0 && Math.abs(col) <= FACE_HALF
      const cell = isOnFace ? cells.charAt(col + FACE_HALF) : ' '

      const leafColor = hair === undefined ? null : hairColor(around, row)
      const color = faceColor(cell, open, gaze) ?? leafColor

      if (color) {
        fillRect(ctx, color, x + dx, top + row, 1, 1)
      }
    }
  })
}

export function drawLocks(ctx: Ctx, x: number, top: number, angle: number): void {
  const sides = [-1, 1]

  for (const side of sides) {
    const around = angle + side * 1.05

    if (Math.cos(around) < 0.05) {
      continue
    }

    const center = x + Math.round(Math.sin(around) * 5.4)

    LOCK.forEach(([offset, width], row) => {
      let lockShift: number

      if (side < 0) {
        lockShift = offset
      } else {
        lockShift = -offset - width + 1
      }

      const left = center + lockShift

      fillRect(ctx, HAIR.dark, left, top + row, width, 1)

      if (row % 3 !== 1) {
        const hairTone = row % 2 ? HAIR.mid : HAIR.light

        fillRect(ctx, hairTone, left + 1, top + row, 1, 1)
      }
    })
  }
}
