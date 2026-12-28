import { isWithin, type Spot } from '../carton/faces'

const LETTERS: Record<string, string[]> = {
  l: ['#', '#', '#', '#', '#'],
  e: ['...', '.#.', '#.#', '##.', '.##'],
  f: ['.#', '#.', '##', '#.', '#.'],
  t: ['..', '#.', '##', '#.', '.#'],
  h: ['#..', '#..', '##.', '#.#', '#.#'],
  o: ['...', '.#.', '#.#', '#.#', '.#.'],
  k: ['#..', '#.#', '##.', '##.', '#.#'],
}

const rowOf = (word: string, row: number) => [...word].map((letter) => LETTERS[letter]?.[row] ?? '').join('.')

export function printWord(word: string) {
  const rows = Array.from({ length: 5 }, (_, row) => rowOf(word, row))
  const width = rows[0]?.length ?? 0
  return { width, height: rows.length, isInk: (spot: Spot, left: number, top: number) => isWithin(spot, left, top, width, rows.length) && rows[Math.floor(spot.v - top)]?.[Math.floor(spot.u - left)] === '#' }
}
