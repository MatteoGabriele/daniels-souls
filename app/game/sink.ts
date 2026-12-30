import { LAVA_Y } from './level'
import { fallBackToSafety } from './safety'
import type { World } from './world'

export interface Sink {
  x: number
  y: number
  facing: number
  time: number
}

const SINK_TIME = 1.2
const THRASH_TIME = 0.45
const SINK_SPEED = 34

export function startSink(world: World): void {
  const player = world.player

  world.sink = { x: player.x, y: LAVA_Y + 4, facing: player.facing, time: 0 }
  player.vx = 0
  player.vy = 0
  player.attack = null
  player.dashTime = 0
}

export const isThrashing = (sink: Sink) => sink.time < THRASH_TIME

export const sinkDepth = (sink: Sink) => Math.max(0, sink.time - THRASH_TIME) * SINK_SPEED

export function updateSink(world: World, dt: number): void {
  const sink = world.sink

  if (!sink || world.player.dead) {
    return
  }

  sink.time = Math.min(SINK_TIME, sink.time + dt)

  if (sink.time < SINK_TIME) {
    return
  }

  fallBackToSafety(world)

  if (!world.player.dead) {
    world.sink = null
  }
}
