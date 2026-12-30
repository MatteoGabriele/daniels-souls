import { isOrchestrator } from './agentModels'
import type { Enemy } from './entities'
import type { World } from './world'

const SOULS = { boss: 8, orchestrator: 3, agent: 1 }

export function releaseSouls(world: World, { x, y, kind, model }: Enemy): void {
  const isBoss = kind === 'boss'
  const agentSouls = isOrchestrator(model) ? SOULS.orchestrator : SOULS.agent

  world.smokes.push({
    x,
    y,
    time: 0,
    souls: isBoss ? SOULS.boss : agentSouls,
    puffs: Array.from({ length: isBoss ? 26 : 14 }, () => {
      const spread = isBoss ? 16 : 9

      return {
        angle: Math.random() * Math.PI * 2,
        radius: 4 + Math.random() * spread,
        size: 2 + Math.random() * 2,
      }
    }),
  })
}
