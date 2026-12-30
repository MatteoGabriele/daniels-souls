import type { Feature } from '#engine/features'
import type { World } from './world'

/** `scene` also runs during a dialogue. `play` runs only while the player controls Daniel. */
export type Phase = 'scene' | 'play'

/** The layers from back to front. */
export type Layer = 'doors' | 'street' | 'streetFront'

export type GameFeature = Feature<World, Phase, Layer>
