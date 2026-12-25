import { sounds } from './audio/sounds'
import { tippedCan } from './level'
import type { World } from './world'

export interface TrashRat {
  home: number
  x: number
  facing: number
  running: boolean
}

const MEALS = [-27, -7, 3]
const DEN = tippedCan.x + 6
const SPEED = { flee: 95, back: 34 }
const RANGE = { scare: 50, calm: 110, height: 60 }

export const createTrashRats = (): TrashRat[] =>
  MEALS.map((dx) => ({ home: tippedCan.x + dx, x: tippedCan.x + dx, facing: -1, running: false }))

export const isHidden = (rat: TrashRat) => rat.x >= DEN

export function updateTrashRats(world: World, dt: number): void {
  const { player, trashRats } = world
  const distance = Math.abs(player.x - tippedCan.x)
  const isClose = Math.abs(player.y - tippedCan.y) < RANGE.height
  if (isClose && distance < RANGE.scare) {
    if (trashRats.some((rat) => rat.x === rat.home)) sounds.ratSqueak()
    for (const rat of trashRats) run(rat, DEN, SPEED.flee * dt)
  } else if (distance > RANGE.calm) {
    for (const rat of trashRats) run(rat, rat.home, SPEED.back * dt)
  } else for (const rat of trashRats) if (rat.running) run(rat, rat.facing > 0 ? DEN : rat.home, SPEED.flee * dt)
}

function run(rat: TrashRat, goal: number, step: number): void {
  const gap = goal - rat.x
  rat.running = gap !== 0
  if (!rat.running) return
  rat.facing = Math.sign(gap)
  rat.x = Math.abs(gap) <= step ? goal : rat.x + rat.facing * step
}
