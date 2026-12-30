import type { Feature } from '#engine/features'
import type { World } from './world.ts'

export type Phase = 'play'
/** The layers from back to front. */
export type Layer = 'back' | 'actors' | 'front'
export type LanternFeature = Feature<World, Phase, Layer>
