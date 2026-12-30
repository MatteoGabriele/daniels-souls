import { defineState } from '#engine/features'
import { drawTrash } from './art/trash/trash'
import { sounds } from './audio/sounds'
import type { GameFeature } from './feature'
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

const rats = defineState((): TrashRat[] =>
  MEALS.map((dx) => ({ home: tippedCan.x + dx, x: tippedCan.x + dx, facing: -1, running: false })),
)

export const ratsOf = rats.of

export const trashRatsFeature: GameFeature = {
  name: 'trashRats',
  reset: rats.reset,
  update: { scene: updateTrashRats },
  draw: { streetFront: (ctx, world, view) => drawTrash(ctx, world, view.x) },
}

export const isHidden = (rat: TrashRat) => rat.x >= DEN

function updateTrashRats(world: World, dt: number): void {
  const { player } = world
  const trashRats = ratsOf(world)
  const distance = Math.abs(player.x - tippedCan.x)
  const isClose = Math.abs(player.y - tippedCan.y) < RANGE.height

  if (isClose && distance < RANGE.scare) {
    const isRatHome = trashRats.some((rat) => rat.x === rat.home)

    if (isRatHome) {
      sounds.ratSqueak()
    }

    for (const rat of trashRats) {
      run(rat, DEN, SPEED.flee * dt)
    }
  } else if (distance > RANGE.calm) {
    for (const rat of trashRats) {
      run(rat, rat.home, SPEED.back * dt)
    }
  } else {
    for (const rat of trashRats) {
      if (rat.running) {
        const goal = rat.facing > 0 ? DEN : rat.home

        run(rat, goal, SPEED.flee * dt)
      }
    }
  }
}

function run(rat: TrashRat, goal: number, step: number): void {
  const gap = goal - rat.x

  rat.running = gap !== 0

  if (!rat.running) {
    return
  }

  rat.facing = Math.sign(gap)

  const hasArrived = Math.abs(gap) <= step

  rat.x = hasArrived ? goal : rat.x + rat.facing * step
}
