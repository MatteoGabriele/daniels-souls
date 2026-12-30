import { isWithin, type Spot } from '../carton/faces'

const LETTERS: Record<string, string[]> = {
  L: ['#..', '#..', '#..', '#..', '###'],
  E: ['###', '#..', '##.', '#..', '###'],
  F: ['###', '#..', '##.', '#..', '#..'],
  T: ['###', '.#.', '.#.', '.#.', '.#.'],
  H: ['#.#', '#.#', '###', '#.#', '#.#'],
  O: ['###', '#.#', '#.#', '#.#', '###'],
  K: ['#.#', '#.#', '##.', '#.#', '#.#'],
}

const rowOf = (word: string, row: number) =>
  [...word].map((letter) => LETTERS[letter]?.[row] ?? '').join('.')

export function printWord(word: string) {
  const rows = Array.from({ length: 5 }, (_, row) => rowOf(word, row))
  const width = rows[0]?.length ?? 0

  function isInk(spot: Spot, left: number, top: number): boolean {
    return (
      isWithin(spot, left, top, width, rows.length) &&
      rows[Math.floor(spot.v - top)]?.[Math.floor(spot.u - left)] === '#'
    )
  }

  return {
    width,
    height: rows.length,
    isInk,
  }
}
