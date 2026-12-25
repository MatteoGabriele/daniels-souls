import { isPartyScene } from './party'
import type { World } from './world'

export const isStaged = (world: World) => isPartyScene(world) || world.rackExit !== null
