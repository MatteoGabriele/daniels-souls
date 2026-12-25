import { sounds } from './audio/sounds'
import { BREAKABLES, isBroken, type BreakableId } from './breakables'
import type { Point } from './level'
import { maxHealth, type RelicId } from './state'
import { burst, showToast, type World } from './world'

export interface Relic extends Point {
  id: RelicId
  text: string
  inside: BreakableId
}

const REACH = { x: 12, y: 22 }
const GOLD = '#ffe27a'

export const RELICS: Relic[] = [
  { id: 'duck', x: BREAKABLES.pizza.x, y: BREAKABLES.pizza.y, text: 'Rubber Duck. One more heal.', inside: 'pizza' },
  { id: 'mug', x: BREAKABLES.tank.x, y: BREAKABLES.tank.y, text: 'Coffee Mug. One more heart.', inside: 'tank' },
  { id: 'backupDuck', x: BREAKABLES.duckTank.x, y: BREAKABLES.duckTank.y, text: 'Backup Duck. Saves you from death once per rest.', inside: 'duckTank' },
]

export function visibleRelics(world: World): Relic[] {
  return RELICS.filter((relic) => !world.save.relics.includes(relic.id) && isBroken(world, relic.inside))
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
  if (relic.id === 'backupDuck') player.duckReady = true
  if (relic.id === 'duck' || relic.id === 'backupDuck') sounds.duckSqueak()
  sounds.relic()
  burst(world, relic.x, relic.y - 8, GOLD, 24, 80)
  showToast(world, relic.text)
}
