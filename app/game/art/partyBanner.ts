import { fillRect } from '#engine/pixel'
import { denVent } from '../level'

type Ctx = CanvasRenderingContext2D

const LETTERS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
}

const LEFT = denVent.x + 128
const TOP = 60
const SIZE = { width: 148, height: 38 }

const sag = (dx: number) =>
  Math.round(Math.sin((dx / SIZE.width) * Math.PI) * 3 + (dx / SIZE.width) * 3)

export function drawBanner(ctx: Ctx): void {
  for (const [dx, reach] of [
    [0, 24],
    [SIZE.width - 1, 26],
  ] as const) {
    for (let step = 0; step < reach; step++) {
      const ropeShift = dx ? step * 0.5 : -step * 0.5

      fillRect(ctx, '#8a8078', LEFT + dx + ropeShift, TOP + sag(dx) - step, 1, 1)
    }
  }

  for (let dx = 0; dx < SIZE.width; dx++) {
    const top = TOP + sag(dx)

    const clothColor = dx % 30 === 14 ? '#e0d2b4' : '#f4e8cc'

    fillRect(ctx, clothColor, LEFT + dx, top, 1, SIZE.height)

    const hemRows = [0, SIZE.height - 2]

    for (const dy of hemRows) {
      const hemColor = Math.floor(dx / 6) % 2 ? '#e85a6a' : '#4ab0a0'

      fillRect(ctx, hemColor, LEFT + dx, top + dy, 1, 2)
    }
  }

  write(ctx, 'NPM', 7, 8, 3, '#d02c34')
  write(ctx, 'LAUNCH', 69, 4, 2, '#1e2c4c')
  write(ctx, 'PARTY', 75, 20, 2, '#1e2c4c')
}

function write(
  ctx: Ctx,
  text: string,
  left: number,
  top: number,
  scale: number,
  color: string,
): void {
  const letters = [...text]

  letters.forEach((letter, i) => {
    const rows = LETTERS[letter] ?? []

    for (const [dy, row] of rows.entries()) {
      const dots = [...row]

      for (const [dx, dot] of dots.entries()) {
        if (dot !== '#') {
          continue
        }

        const at = left + (i * 6 + dx) * scale

        fillRect(ctx, color, LEFT + at, TOP + top + dy * scale + sag(at), scale, scale)
      }
    }
  })
}
