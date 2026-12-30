import type { EnemyState } from './entities'
import type { World } from './world'

const INTRO_STATES = new Set<EnemyState>(['drop', 'speak'])

export const isIntroState = (state: EnemyState) => INTRO_STATES.has(state)

export const isBossPresenting = (world: World) =>
  !world.save.speedrun && world.enemies.some((enemy) => isIntroState(enemy.state))
