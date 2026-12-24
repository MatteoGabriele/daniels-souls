import { sounds } from './audio/sounds'
import { BREAKABLES, isBroken, type BreakableId } from './breakables'
import { TILE } from './constants'
import type { Point } from './level'
import { maxHealth, type RelicId } from './state'
import { burst, showToast, type World } from './world'

export interface Relic extends Point {
  id: RelicId
  text: string
  inside: BreakableId | null
}

const REACH = { x: 12, y: 22 }
const GOLD = '#ffe27a'

export const RELICS: Relic[] = [
  { id: 'duck', x: BREAKABLES.pizza.x, y: BREAKABLES.pizza.y, text: 'Rubber Duck. One more heal.', inside: 'pizza' },
  { id: 'keyboard', x: 287 * TILE, y: 5 * TILE, text: 'Old Keyboard. Nitro fills faster.', inside: null },
  { id: 'mug', x: BREAKABLES.tank.x, y: BREAKABLES.tank.y, text: 'Coffee Mug. One more heart.', inside: 'tank' },
]

export function visibleRelics(world: World): Relic[] {
  return RELICS.filter((relic) => !world.save.relics.includes(relic.id) && (relic.inside === null || isBroken(world, relic.inside)))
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
