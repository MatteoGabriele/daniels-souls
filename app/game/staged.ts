import { isTapScene } from './catTap'
import { isMeetingMatteo } from './matteo'
import { isHearingWarning } from './matteoWarning'
import { isPartyScene } from './party'
import { isTurningValve } from './valveWheel'
import type { World } from './world'

export const isStaged = (world: World) => isPartyScene(world) || isMeetingMatteo(world) || isHearingWarning(world) || isTapScene(world) || isTurningValve(world) || world.rackExit !== null
