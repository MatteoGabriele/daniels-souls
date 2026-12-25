import type { View } from './camera'
import { VIEW_WIDTH } from './constants'
import { inSameHalf } from './agentScan'
import type { World } from './world'

export interface ScoutCount {
  agents: number
  souls: number
}

export interface Scout {
  visible: boolean
  left: ScoutCount
  right: ScoutCount
}

const AGENT_RANGE = 480

export const createScout = (): Scout => ({ visible: false, left: { agents: 0, souls: 0 }, right: { agents: 0, souls: 0 } })

export function syncScout(world: World, view: View): void {
  const { scout } = world.hud
  scout.visible = world.matteo !== null && !world.gatesClosed && !world.climb && !world.monologue
  if (!scout.visible) return
  const isReachable = (x: number) => inSameHalf(x, world.player.x)
  const isNear = (x: number) => isReachable(x) && Math.abs(x - world.player.x) < AGENT_RANGE
  const count = (side: ScoutCount, isBeyond: (x: number) => boolean) => {
    side.agents = world.enemies.filter((enemy) => !enemy.dead && isNear(enemy.x) && isBeyond(enemy.x)).length
    side.souls = world.essences.filter((essence) => isReachable(essence.x) && isBeyond(essence.x)).length + lostSouls(world, isReachable, isBeyond)
  }
  count(scout.left, (x) => x < view.x)
  count(scout.right, (x) => x > view.x + VIEW_WIDTH)
}

function lostSouls(world: World, isReachable: (x: number) => boolean, isBeyond: (x: number) => boolean): number {
  const stash = world.save.stash
  return stash && isReachable(stash.x) && isBeyond(stash.x) ? stash.amount : 0
}
