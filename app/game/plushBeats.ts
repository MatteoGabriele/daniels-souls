import { randomBetween } from '#engine/math'

type PlushMove =
  | 'watch'
  | 'peek'
  | 'fish'
  | 'stalk'
  | 'pounce'
  | 'bite'
  | 'kick'
  | 'sniff'
  | 'nudge'
  | 'rest'

type Path = readonly [from: number, to: number]

export interface PlushBeat {
  move: PlushMove
  seconds: number
  cat: Path
  crab: Path
}

export const FIRST_REACH = 13
export const PLAY_REACH = 17
export const NUDGE_REACH = 22
export const FISH_TIMES = [0.1, 0.4, 0.72]

const beat = (move: PlushMove, seconds: number, cat: Path, crab: Path): PlushBeat => ({
  move,
  seconds,
  cat,
  crab,
})

const still = (x: number): Path => [x, x]

const rest = (crab: number, from = crab): PlushBeat =>
  beat('rest', randomBetween(14, 22), still(crab - 9), [from, crab])

export function firstPlay(crab: number): PlushBeat[] {
  const cat = crab - FIRST_REACH

  return [
    beat('watch', randomBetween(0.6, 1), still(cat), still(crab)),
    beat('peek', 0.5, still(cat), still(crab)),
    beat('fish', 0.9, still(cat), still(crab)),
    beat('stalk', 1.2, [cat, cat + 3], [crab, crab + 19]),
    beat('pounce', 0.35, [cat + 3, cat + 23], still(crab + 19)),
    beat('bite', 0.65, still(crab + 10), still(crab + 17)),
    beat('kick', randomBetween(1.4, 2), still(crab + 12), still(crab + 11)),
    beat('stalk', 0.6, still(crab + 12), [crab + 15, crab + 25]),
    beat('pounce', 0.25, [crab + 12, crab + 17], still(crab + 25)),
    beat('bite', 0.6, still(crab + 17), still(crab + 25)),
    rest(crab + 25),
  ]
}

export function playAgain(crab: number): PlushBeat[] {
  const kicks = Math.random() < 0.6

  const beats = [
    beat('stalk', randomBetween(0.7, 1.4), [crab - PLAY_REACH, crab - PLAY_REACH + 2], still(crab)),
    beat('pounce', 0.25, [crab - PLAY_REACH + 2, crab - 8], still(crab)),
    beat('bite', randomBetween(0.5, 1.1), still(crab - 8), still(crab)),
  ]

  if (!kicks) {
    return [...beats, rest(crab, crab)]
  }

  const kick = beat('kick', randomBetween(1.1, 2.2), still(crab - 4), still(crab - 5))

  return [...beats, kick, rest(crab, crab - 5)]
}

export function battlePlay(crab: number, isHidden: boolean): PlushBeat[] {
  const cat = crab - NUDGE_REACH
  const slide = isHidden ? 25 : 4

  return [
    beat('sniff', randomBetween(1, 1.6), still(cat), still(crab)),
    beat('nudge', 0.95, still(cat), [crab, crab + slide]),
    beat('rest', randomBetween(6, 10), still(cat), still(crab + slide)),
  ]
}
