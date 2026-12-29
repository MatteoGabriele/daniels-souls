import { areaAt, jamesSpot } from './level'
import type { World } from './world'
import { viewport } from './viewport'

const LOOK = { start: 0.2, rate: 8, frames: 28 }
const HOME_SHOT = 0.6
const END = 4
const BACK_X = jamesSpot.x + 50

const isLeadingToLift = ({ james }: World) => james.trick?.leadsToLift === true

const isOpen = ({ save }: World) => save.liftOpen || save.speedrun

export const isShowingHome = ({ james }: World) => james.reveal !== null && james.reveal >= HOME_SHOT

export const isWayShut = (world: World) => (world.james.reveal !== null ? !isShowingHome(world) : isLeadingToLift(world) || !isOpen(world))

export const cameraEnd = (world: World) => (areaAt(world.player.x) === 'service' && isWayShut(world) ? BACK_X - viewport.width : Infinity)

export function lookFrame(reveal: number | null): number | null {
  if (reveal === null) return null
  const frame = (reveal - LOOK.start) * LOOK.rate
  return frame >= 0 && frame < LOOK.frames ? frame : null
}

export function updateReveal({ james }: World, dt: number): void {
  if (james.reveal === null) return
  const time = james.reveal + dt
  james.reveal = time < END ? time : null
}
