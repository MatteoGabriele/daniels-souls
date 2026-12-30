import type { Box } from '#engine/math'
import { overlaps } from '#engine/physics'
import { sounds } from './audio/sounds'
import { lookAtPlush, rollOutPlush, stopFirstPlay } from './crabPlush'
import { ADMIN_CORNER, areaAt, plushSpot } from './level'
import { TILE } from './constants'
import type { World } from './world'

export interface AdminChair {
  time: number | null
  side: number
  freesPlush: boolean
}

const LEFT = ADMIN_CORNER.left * TILE + 38
const BOX: Box = { left: LEFT, top: plushSpot.y - 14, right: LEFT + 10, bottom: plushSpot.y }
const ROLL = { distance: 14, time: 0.7 }
const LOOK_AT = 1.5
const NEAR = 60

export const createAdminChair = (): AdminChair => ({ time: null, side: 1, freesPlush: false })

export const chairOffset = ({ time, side }: AdminChair) => {
  if (time === null) {
    return 0
  }

  const left = 1 - Math.min(1, time / ROLL.time)
  const rolled = 1 - left ** 2

  return side * ROLL.distance * rolled
}

export function strikeChair(world: World, hitbox: Box): void {
  const { chair, player, save } = world

  if (chair.time !== null || !overlaps(hitbox, BOX)) {
    return
  }

  Object.assign(chair, { time: 0, side: player.facing, freesPlush: !save.foundPlush })
  world.shake = Math.max(world.shake, 1)
  sounds.chairRoll()

  if (chair.freesPlush) {
    stopFirstPlay(world)
  }
}

export function updateAdminChair(world: World, dt: number): void {
  const { chair, player } = world

  if (chair.time === null) {
    return
  }

  const before = chair.time

  chair.time += dt

  if (!chair.freesPlush) {
    return
  }

  rollOutPlush(world, before, chair.time)

  const isNear = areaAt(player.x) === 'watchRoom' && Math.abs(player.x - world.plush.x) < NEAR

  if (before < LOOK_AT && chair.time >= LOOK_AT && isNear && player.onGround && !world.monologue) {
    lookAtPlush(world)
  }
}
