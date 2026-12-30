import { createFeatures, type FeatureSet } from '#engine/features'
import type { Layer, Phase } from './feature.ts'
import { keeperFeature } from './keeper.ts'
import { lampsFeature } from './lamps.ts'
import { slimeFeature } from './slime.ts'
import { sparksFeature } from './sparks.ts'
import type { World } from './world.ts'

export const features: FeatureSet<World, Phase, Layer> = createFeatures([
  lampsFeature,
  keeperFeature,
  slimeFeature,
  sparksFeature,
])
