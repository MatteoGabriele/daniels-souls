import { PIXEL, place, snap } from './space.mjs'

const HEIGHT = 5

const LETTERS = {
  A: '010 101 111 101 101',
  C: '111 100 100 100 111',
  D: '110 101 101 101 110',
  E: '111 100 110 100 111',
  F: '111 100 110 100 100',
  H: '101 101 111 101 101',
  J: '001 001 001 101 010',
  K: '101 101 110 101 101',
  L: '100 100 100 100 111',
  N: '110 101 101 101 101',
  O: '111 101 101 101 111',
  R: '110 101 110 101 101',
  S: '111 100 111 001 111',
  T: '111 010 010 010 010',
  V: '101 101 101 101 010',
  Y: '101 101 010 010 010',
  '.': '0 0 0 0 1',
  '?': '111 001 011 000 010',
}

let facing = 1

export const printFacing = (side) => {
  facing = side
}

const cellsOf = (letter, row) => LETTERS[letter].split(' ')[row]

/** Returns for each column of the text the column where its letter starts. */
function letterStarts(text) {
  const starts = []

  for (const letter of text) {
    const start = starts.length
    const width = cellsOf(letter, 0).length + 1

    for (let column = 0; column < width; column++) {
      starts.push(start)
    }
  }

  return starts
}

// Letters stay on the pixel grid. On a tilted thing each letter steps up or down.
export function printer(at, pose, text, rise = 0) {
  const letters = [...text]

  const rows = Array.from({ length: HEIGHT }, (_, row) => {
    const cells = letters.map((letter) => cellsOf(letter, row))

    return cells.join('0')
  })

  const width = rows[0].length

  const starts = letterStarts(text)

  const middle = place([0, rise, pose.depth ?? 0], at, pose)
  const left = snap(middle[0] * facing - (width * PIXEL) / 2)
  const top = snap(middle[1] + (HEIGHT / 2) * PIXEL)
  const slope = Math.tan(pose.turn ?? 0) * facing

  function markAt(...spot) {
    const [x, y] = place(spot, at, pose)
    const col = Math.floor((x * facing - left) / PIXEL + 1e-6)

    const step = Math.round(
      (starts[Math.max(0, Math.min(width - 1, col))] + 1.5 - width / 2) * slope,
    )

    const row = Math.floor((top - y) / PIXEL + 1e-6) + step

    if (rows[row]?.[col] === '1') {
      return 'ink'
    }

    if (col >= -1 && col <= width && row >= -1 && row <= HEIGHT) {
      return 'margin'
    }

    return null
  }

  return markAt
}
