import { sounds } from './audio/sounds'
import { TILE } from './constants'
import type { Enemy } from './entities'
import { areaAt, SHAFT_COL } from './level'

const MOUTH_X = SHAFT_COL * TILE + 6
const SIGNAL_DEPTH = 40
const OFFLINE_TIME = 2.8

export const isOutOfSignal = (x: number) => areaAt(x) === 'sewer' && x < MOUTH_X - SIGNAL_DEPTH

export function stopAtSewer(enemy: Enemy, startX: number, isTargetGone: boolean): void {
  if (startX < MOUTH_X || enemy.x >= MOUTH_X) {
    return
  }

  enemy.x = MOUTH_X
  enemy.vx = 0

  if (!isTargetGone || enemy.state !== 'chase') {
    return
  }

  enemy.state = 'offline'
  enemy.timer = OFFLINE_TIME
  sounds.agentOffline()
}
