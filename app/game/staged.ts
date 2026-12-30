import { isWatchingBooks } from './bookcase'
import { isCrabEnding } from './crabEnd'
import { isTapScene } from './catTap'
import { isJamesTrick } from './jamesTrick'
import { isMeetingMatteo } from './matteo'
import { isHearingWarning } from './matteoWarning'
import { isPartyScene } from './party'
import { isTurningValve } from './valveWheel'
import { isUsingPad } from './wallPad'
import type { World } from './world'

export const isStaged = (world: World) => {
  return (
    isPartyScene(world) ||
    isMeetingMatteo(world) ||
    isHearingWarning(world) ||
    isTapScene(world) ||
    isCrabEnding(world) ||
    isTurningValve(world) ||
    isUsingPad(world) ||
    isWatchingBooks(world) ||
    isJamesTrick(world) ||
    world.james.nextTalk !== null ||
    world.hookScene !== null ||
    world.rackExit !== null
  )
}
