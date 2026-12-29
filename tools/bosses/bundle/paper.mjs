import { sheet, startFrame, wad } from './rubbish.mjs'
import { printFacing } from './printer.mjs'
import { spin } from './space.mjs'

const MIDDLE = [0, 7.4]

export function paperParts({ shape, turn }) {
  startFrame()
  printFacing(1)
  if (shape === 'wad') return [spin(wad(7, [0, 7.4, 0], 'paper', 5), MIDDLE, turn, [0, 0])]
  return [sheet([15, 18], [0, 9.4, 0], { kind: 'types', text: 'ANY', ink: 'white', seed: 3, bend: 2, rise: 3, turn, yaw: turn * 0.6 })]
}

export const PAPER_CLIPS = {
  wad: [0, 1, 2, 3].map((quarter) => ({ shape: 'wad', turn: (quarter * Math.PI) / 2 })),
  page: [-0.5, -0.1, 0.4, 0.1].map((turn) => ({ shape: 'page', turn })),
}
