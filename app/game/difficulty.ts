export const CROWD_LIMIT = 4
const PACE = { step: 0.15, limit: 1.4 }
const HIT_LIMIT = 3
const HORDE = { countStep: 2, countCycles: 2 }

export interface HordeWave {
  count: number
  alive: number
  interval: number
}

const HORDE_WAVES: HordeWave[] = [
  { count: 9, alive: 5, interval: 0.4 },
  { count: 12, alive: 6, interval: 0.3 },
  { count: 16, alive: 7, interval: 0.22 },
]

export const enemyHealth = (base: number, cycle: number) => base * (1 + cycle)

export const enemyPace = (cycle: number) => Math.min(PACE.limit, 1 + cycle * PACE.step)

export const hitStrength = (cycle: number) => Math.min(HIT_LIMIT, 1 + Math.ceil(cycle / 2))

export function hordeWaves(cycle: number): HordeWave[] {
  const extra = Math.min(HORDE.countCycles, cycle) * HORDE.countStep

  return HORDE_WAVES.map((wave) => ({ ...wave, count: wave.count + extra }))
}
