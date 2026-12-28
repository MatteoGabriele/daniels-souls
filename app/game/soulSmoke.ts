import { isOrchestrator } from './agentModels'
import type { Enemy } from './entities'
import type { World } from './world'

const SOULS = { boss: 8, orchestrator: 3, agent: 1 }

export function releaseSouls(world: World, { x, y, kind, model }: Enemy): void {
  const isBoss = kind === 'boss'
  world.smokes.push({
    x, y, time: 0, souls: isBoss ? SOULS.boss : isOrchestrator(model) ? SOULS.orchestrator : SOULS.agent,
    puffs: Array.from({ length: isBoss ? 26 : 14 }, () => ({ angle: Math.random() * Math.PI * 2, radius: 4 + Math.random() * (isBoss ? 16 : 9), size: 2 + Math.random() * 2 })),
  })
}
