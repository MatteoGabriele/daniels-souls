import type { Shot } from './entities'
import { groundImpact, type Impact } from './impact'
import type { World } from './world'

const CRUMBLE: Impact = { radius: 5, chunks: 14, dust: 8, fallingRocks: 0, shake: 3 }

export const SLAB_REACH = 9

export const isSlab = ({ landing }: Shot) => landing !== undefined

export const crumble = (world: World, { x, landing, y }: Shot) =>
  groundImpact(world, x, landing?.y ?? y, CRUMBLE)
