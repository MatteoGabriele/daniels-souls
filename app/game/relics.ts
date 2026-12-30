import { sounds } from './audio/sounds'
import { BREAKABLES, isBroken } from './breakables'
import { isShoeOut, shoeSpot } from './lostShoe'
import type { Point } from './level'
import { maxHealth, type SaveState } from './state'
import { burst, showToast, type World } from './world'

type FloatingId = 'duck' | 'mug' | 'shoes'
type FoundId = FloatingId | 'glove'

interface FloatingRelic {
  id: FloatingId
  place: (world: World) => Point
  isOut: (world: World) => boolean
}

export type Relic = FloatingRelic & Point

const REACH = { x: 12, y: 22 }
const GOLD = '#ffe27a'

const TEXTS: Record<FoundId, string> = {
  duck: 'Rubber Duck. One more heal.',
  mug: 'Coffee Mug. One more heart.',
  glove: 'Lefthook. Your third punch sends agents flying.',
  shoes: 'Red Shoes. Blazingly fast.',
}

const FLOATING: FloatingRelic[] = [
  { id: 'duck', place: () => BREAKABLES.pizza, isOut: (world) => isBroken(world, 'pizza') },
  { id: 'mug', place: () => BREAKABLES.tank, isOut: (world) => isBroken(world, 'tank') },
  { id: 'shoes', place: shoeSpot, isOut: isShoeOut },
]

export const RELIC_COUNT = Object.keys(TEXTS).length

export const countRelics = ({ relics }: SaveState) => relics.filter((id) => id in TEXTS).length

export function visibleRelics(world: World): Relic[] {
  const { save } = world

  const missingRelics = FLOATING.filter((relic) => {
    const isFound = save.relics.includes(relic.id)

    return !isFound && relic.isOut(world)
  })

  const relics = missingRelics.map((relic) => {
    const { x, y } = relic.place(world)

    return { ...relic, x, y }
  })

  return relics
}

export function collectRelics(world: World): void {
  const player = world.player

  for (const relic of visibleRelics(world)) {
    if (Math.abs(relic.x - player.x) > REACH.x || Math.abs(relic.y - player.y) > REACH.y) {
      continue
    }

    takeRelic(world, relic.id, relic)
  }
}

export function takeRelic(world: World, id: FoundId, { x, y }: Point): void {
  const { save, player } = world

  save.relics.push(id)

  if (id === 'duck') {
    player.hotfixes++
  }

  if (id === 'mug') {
    player.health = maxHealth(save)
  }

  if (id === 'duck') {
    sounds.duckSqueak()
  }

  sounds.relic()
  burst(world, x, y - 8, GOLD, 24, 80)
  showToast(world, TEXTS[id])
}
