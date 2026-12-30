import { fillRect } from '#engine/pixel'

type Ctx = CanvasRenderingContext2D

const TEETH = 26
const SIZE = { tooth: 22.6, rim: 20, inside: 14.6, bolt: 1.5, boltRing: 17.3 }
const BOLTS = 5

const COLORS = {
  outline: '#180a06',
  rim: '#c2562a',
  light: '#f2935a',
  shade: '#7e3218',
  inside: '#1a0d0a',
  letter: '#ffb070',
}

const LETTER = [
  '##############...',
  '################.',
  '..####....#####..',
  '..####.....####..',
  '..####.....####..',
  '..####....####...',
  '..###########....',
  '..##########.....',
  '..####...####....',
  '..####....####...',
  '..####....#####..',
  '########...######',
  '########....#####',
]

const LETTER_WIDTH = 17

function isLetter(x: number, y: number): boolean {
  const row = LETTER[Math.floor(y + LETTER.length / 2)]

  return row?.charAt(Math.floor(x + LETTER_WIDTH / 2)) === '#'
}

function isBolt(distance: number, turn: number): boolean {
  const step = (Math.PI * 2) / BOLTS
  const fromTop = (turn + Math.PI / 2) % step
  const offset = ((fromTop + step * 1.5) % step) - step / 2

  return Math.hypot(distance - SIZE.boltRing, offset * SIZE.boltRing) < SIZE.bolt
}

function colorAt(dx: number, dy: number): string | null {
  const distance = Math.hypot(dx, dy)
  const turn = Math.atan2(dy, dx)
  const edge = Math.cos(turn * TEETH) > -0.1 ? SIZE.tooth : SIZE.rim

  if (distance > edge + 1) {
    return null
  }

  if (distance > edge) {
    return COLORS.outline
  }

  if (distance < SIZE.inside) {
    return isLetter(dx, dy) ? COLORS.letter : COLORS.inside
  }

  if (distance < SIZE.inside + 1 || isBolt(distance, turn)) {
    return COLORS.outline
  }

  const facing = (dx + dy) / distance

  if (facing < -0.9) {
    return COLORS.light
  }

  if (facing > 0.8) {
    return COLORS.shade
  }

  return COLORS.rim
}

export function drawRustGear(ctx: Ctx, x: number, y: number): void {
  const reach = 24

  for (let dy = -reach; dy <= reach; dy++) {
    for (let dx = -reach; dx <= reach; dx++) {
      const color = colorAt(dx, dy)

      if (color) {
        fillRect(ctx, color, x + dx, y + dy, 1, 1)
      }
    }
  }
}
