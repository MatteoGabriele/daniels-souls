import { hasArrived } from './approach'
import type { Point } from './level'
import type { World } from './world'

const NOTICE = { late: 4, after: 130, height: 60 }
const APPROACH_TIMEOUT = 3

export interface Hideout extends Point {
  talkDistance: number
}

export const talkSpot = ({ x, talkDistance }: Hideout) => x - talkDistance

export interface Stance extends Point {
  crouch: number
  walked: number | null
}

export function sneakProgress(phase: string, time: number, duration: number): number {
  const sneaked = Math.min(1, time / duration)

  if (phase === 'sneakOut') {
    return sneaked
  }

  if (phase === 'sneakBack') {
    return 1 - sneaked
  }

  return 1
}

export function reaches({ player }: World, hideout: Hideout): boolean {
  const dx = player.x - hideout.x

  return (
    Math.abs(player.y - hideout.y) <= NOTICE.height &&
    dx >= NOTICE.late - hideout.talkDistance &&
    dx <= NOTICE.after
  )
}

export function stopDaniel({ player }: World): void {
  Object.assign(player, { attack: null, dashTime: 0, healTime: 0, trail: [] })
}

export function arrivesAt({ player }: World, hideout: Hideout, time: number): boolean {
  const x = talkSpot(hideout)

  if (!hasArrived(player, x) && time < APPROACH_TIMEOUT) {
    return false
  }

  Object.assign(player, { x, vx: 0, facing: 1 })

  return true
}
