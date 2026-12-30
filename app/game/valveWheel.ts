import { sounds } from './audio/sounds'
import { ventValve } from './level'
import { stopDaniel } from './matteoSneak'
import type { StrikePhase } from './sprites'
import { burst, showToast, type World } from './world'

const REACH = 20
const HEAVE_TIME = 0.75
const HEAVES = 4
const PUSH_SHARE = 0.35
const TURN = Math.PI * 0.7
const STAND_AWAY = 9
const STEAM = '#cfe6ee'
const AIR_MESSAGE = 'Far below, stale air stirs.'

export const isNearValve = ({ player, save, valveTime, hud }: World) => {
  return (
    !save.ventsOn &&
    valveTime === null &&
    !hud.bossVisible &&
    player.onGround &&
    Math.abs(player.x - ventValve.x) < REACH &&
    Math.abs(player.y - ventValve.y) < 4
  )
}

export const isTurningValve = (world: World) => world.valveTime !== null

export function startValve(world: World): void {
  stopDaniel(world)
  world.valveTime = 0
  Object.assign(world.player, { x: ventValve.x - STAND_AWAY, vx: 0, facing: 1 })
}

export const heavePhase = (time: number): StrikePhase => {
  if ((time / HEAVE_TIME) % 1 < PUSH_SHARE) {
    return 'load'
  }

  return 'recover'
}

export function valveAngle({ valveTime, save }: World): number {
  if (valveTime === null) {
    return save.ventsOn ? HEAVES * TURN : 0
  }

  const heave = Math.floor(valveTime / HEAVE_TIME)
  const share = Math.max(0, (valveTime / HEAVE_TIME - heave - PUSH_SHARE) / (1 - PUSH_SHARE))

  return (heave + 1 - (1 - share) ** 3) * TURN
}

export function updateValve(world: World, dt: number): void {
  const before = world.valveTime

  if (before === null) {
    return
  }

  const time = before + dt

  world.valveTime = time

  const pushes = (at: number) => Math.floor(at / HEAVE_TIME - PUSH_SHARE)

  if (pushes(time) > pushes(before)) {
    sounds.valveCreak()
  }

  if (time < HEAVES * HEAVE_TIME) {
    return
  }

  world.valveTime = null
  world.save.ventsOn = true
  world.shake = Math.max(world.shake, 3)
  burst(world, ventValve.x, ventValve.y - 26, STEAM, 16, 60, -40)
  sounds.fanStart()
  showToast(world, AIR_MESSAGE)
}
