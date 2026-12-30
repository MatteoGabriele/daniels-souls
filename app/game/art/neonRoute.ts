import { fillRect } from '#engine/pixel'
import { denVent } from '../level'
import { looseContact } from '../looseContact'
import { drawOpenVent } from './openVent'
import { drawTube, makeTube, trace, type Tube } from './neonTube'

type Ctx = CanvasRenderingContext2D
type Stroke = [number, number][]

const { x } = denVent
const PINK = [255, 60, 150] as const
const MINT = [20, 235, 150] as const
const SIGN = { x: x + 22, y: 52 }

const LETTERS: Record<string, Stroke[]> = {
  B: [
    [
      [0, 0],
      [0, 13],
      [5, 13],
      [6, 12],
      [6, 8],
      [5, 6],
      [0, 6],
    ],
    [
      [0, 0],
      [4, 0],
      [5, 1],
      [5, 5],
      [4, 6],
    ],
  ],
  O: [
    [
      [1, 0],
      [5, 0],
      [6, 1],
      [6, 12],
      [5, 13],
      [1, 13],
      [0, 12],
      [0, 1],
      [1, 0],
    ],
  ],
  T: [
    [
      [0, 0],
      [6, 0],
    ],
    [
      [3, 0],
      [3, 13],
    ],
  ],
  U: [
    [
      [0, 0],
      [0, 12],
      [1, 13],
      [5, 13],
      [6, 12],
      [6, 0],
    ],
  ],
  S: [
    [
      [6, 1],
      [5, 0],
      [1, 0],
      [0, 1],
      [0, 5],
      [1, 6],
      [5, 7],
      [6, 8],
      [6, 12],
      [5, 13],
      [1, 13],
      [0, 12],
    ],
  ],
  E: [
    [
      [6, 0],
      [0, 0],
      [0, 13],
      [6, 13],
    ],
    [
      [0, 6],
      [4, 6],
    ],
  ],
  R: [
    [
      [0, 13],
      [0, 0],
      [5, 0],
      [6, 1],
      [6, 5],
      [5, 6],
      [0, 6],
    ],
    [
      [3, 6],
      [6, 13],
    ],
  ],
}

const LINES = [
  { text: 'BEST', dx: 11, dy: 0 },
  { text: 'ROUTER', dx: 0, dy: 20 },
]

const ROUTE: Stroke = [
  [x + 66, 92],
  [x + 12, 146],
]

const SEGMENT = 11

let sign: Tube[] | null = null
let route: Tube[] | null = null

function letterTubes(): Tube[] {
  const tubes = LINES.flatMap(({ text, dx, dy }) => {
    const lineTubes = [...text].map((letter, i) => {
      const dots = (LETTERS[letter] ?? []).flatMap((stroke) => trace(stroke))

      const left = SIGN.x + dx + i * 11
      const top = SIGN.y + dy
      const placedDots = dots.map(([px, py]) => [left + px, top + py] as const)

      return makeTube(placedDots, PINK, 0.75)
    })

    return lineTubes
  })

  return tubes
}

function routeTubes(): Tube[] {
  const dots = trace(ROUTE)
  const count = Math.ceil(dots.length / SEGMENT)

  const pieces = Array.from({ length: count }, (_, i) =>
    dots.slice(i * SEGMENT, (i + 1) * SEGMENT - 2),
  )

  const head = trace([
    [x + 10, 136],
    [x + 10, 148],
    [x + 22, 148],
  ])

  const tubePieces = [...pieces.filter((piece) => piece.length > 1), head]

  return tubePieces.map((piece) => makeTube(piece, MINT, 0.8))
}

const LAST = LINES.reduce((count, { text }) => count + text.length, 0) - 1

export function drawNeonRoute(ctx: Ctx, clock: number, isRevealed: boolean): void {
  sign ??= letterTubes()
  route ??= routeTubes()
  ctx.save()

  if (!isRevealed) {
    ctx.beginPath()
    ctx.rect(x + 3, 0, 400, 400)
    ctx.clip()
  }

  const postOffsets = [2, 60]

  for (const dx of postOffsets) {
    fillRect(ctx, '#2a2c36', SIGN.x + dx, 34, 1, SIGN.y - 37)
  }

  fillRect(ctx, '#2a2c36', SIGN.x - 2, SIGN.y - 3, 68, 1)

  const hum = 0.95 + Math.sin(clock * 47) * 0.05

  sign.forEach((tube, i) => {
    const contact = i === LAST ? looseContact(clock) : 1

    return drawTube(ctx, tube, hum * contact)
  })

  const wave = (clock * 11) % (route.length + 3)

  route.forEach((tube, i) =>
    drawTube(ctx, tube, 0.62 + Math.max(0, 1 - Math.abs(wave - i) / 1.6) * 0.38),
  )

  const spill = isRevealed ? 1 : 0.45

  reflect(ctx, SIGN.x + 32, 52, '255,60,150', clock, spill)
  reflect(ctx, x + 22, 34, '20,235,150', clock, spill)
  ctx.restore()

  if (isRevealed) {
    drawOpenVent(ctx, clock)
  }
}

function reflect(
  ctx: Ctx,
  center: number,
  half: number,
  color: string,
  clock: number,
  power: number,
): void {
  for (let row = 0; row < 16; row++) {
    for (let dx = -half; dx < half; dx += 2) {
      const noise = Math.sin(dx * 12.9 + row * 78.2) * 0.5 + 0.5
      const across = 1 - Math.abs(dx) / half
      const down = 1 - row / 16
      const strength = across * down * 0.42 * power

      if (noise < 0.35) {
        continue
      }

      fillRect(
        ctx,
        `rgba(${color},${(strength * (0.8 + Math.sin(clock * 2 + row) * 0.1)).toFixed(2)})`,
        center + dx + (row % 2),
        161 + row,
        2,
        1,
      )
    }
  }
}
