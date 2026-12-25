import { hasArrived } from './approach'
import type { Point } from './level'
import type { World } from './world'

export const SNEAK_TIME = 1.1

const SNEAK = { lift: 1, steps: 4 }
const TALK_DISTANCE = 44
const NOTICE = { before: 40, after: 130, height: 60 }
const APPROACH_TIMEOUT = 3

export const talkSpot = (hideout: Point) => hideout.x - TALK_DISTANCE

export function sneakProgress(phase: string, time: number): number {
  const sneaked = Math.min(1, time / SNEAK_TIME)
  return phase === 'sneakOut' ? sneaked : phase === 'sneakBack' ? 1 - sneaked : 1
}

export function sneakSpot(hideout: Point, side: number, phase: string, time: number): Point {
  const out = sneakProgress(phase, time)
  const lift = Math.abs(Math.sin(out * Math.PI * SNEAK.steps)) * SNEAK.lift
  return { x: hideout.x + side * out, y: hideout.y - lift }
}

export function reaches({ player }: World, hideout: Point): boolean {
  const dx = player.x - hideout.x
  return Math.abs(player.y - hideout.y) <= NOTICE.height && dx >= -NOTICE.before && dx <= NOTICE.after
}

export function stopDaniel({ player }: World): void {
  Object.assign(player, { attack: null, dashTime: 0, healTime: 0, trail: [] })
}

export function arrivesAt({ player }: World, hideout: Point, time: number): boolean {
  const x = talkSpot(hideout)
  if (!hasArrived(player, x) && time < APPROACH_TIMEOUT) return false
  Object.assign(player, { x, vx: 0, facing: 1 })
  return true
}
