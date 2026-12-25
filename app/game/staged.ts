import { isMeetingMatteo } from './matteo'
import { isHearingWarning } from './matteoWarning'
import { isPartyScene } from './party'
import type { World } from './world'

export const isStaged = (world: World) => isPartyScene(world) || isMeetingMatteo(world) || isHearingWarning(world) || world.rackExit !== null
