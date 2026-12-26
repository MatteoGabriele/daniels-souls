import { sounds } from './audio/sounds'
import { BREAKABLES, isBroken } from './breakables'
import { loftHatch, type Point } from './level'
import { maxHealth, type RelicId } from './state'
import { burst, showToast, type World } from './world'

export interface Relic extends Point {
  id: RelicId
  text: string
  isOut: (world: World) => boolean
}

const REACH = { x: 12, y: 22 }
const GOLD = '#ffe27a'

export const RELICS: Relic[] = [
  { id: 'duck', x: BREAKABLES.pizza.x, y: BREAKABLES.pizza.y, text: 'Rubber Duck. One more heal.', isOut: (world) => isBroken(world, 'pizza') },
  { id: 'mug', x: BREAKABLES.tank.x, y: BREAKABLES.tank.y, text: 'Coffee Mug. One more heart.', isOut: (world) => isBroken(world, 'tank') },
  { id: 'glove', x: BREAKABLES.gloveTank.x, y: BREAKABLES.gloveTank.y, text: 'Git Hooks. Your third punch sends agents flying.', isOut: (world) => isBroken(world, 'gloveTank') },
  { id: 'shoes', x: loftHatch.x, y: loftHatch.y, text: 'Red Shoes. Blazingly fast.', isOut: ({ save }) => save.crabDefeated },
]

export function visibleRelics(world: World): Relic[] {
  const { save } = world
  return RELICS.filter((relic) => !save.relics.includes(relic.id) && relic.isOut(world)).map((relic) => (relic.id === 'shoes' ? { ...relic, x: save.shoesX } : relic))
}

export function collectRelics(world: World): void {
  const player = world.player
  for (const relic of visibleRelics(world)) {
    if (Math.abs(relic.x - player.x) > REACH.x || Math.abs(relic.y - player.y) > REACH.y) continue
    takeRelic(world, relic)
  }
}

function takeRelic(world: World, relic: Relic): void {
  const { save, player } = world
  save.relics.push(relic.id)
  if (relic.id === 'duck') player.hotfixes++
  if (relic.id === 'mug') player.health = maxHealth(save)
  if (relic.id === 'duck') sounds.duckSqueak()
  sounds.relic()
  burst(world, relic.x, relic.y - 8, GOLD, 24, 80)
  showToast(world, relic.text)
}
