import { createFeatures } from '#engine/features'
import { crowsFeature } from './crows'
import { entryDoorFeature } from './entryDoor'
import type { Layer, Phase } from './feature'
import { passersbyFeature } from './passersby'
import { trashRatsFeature } from './trashRats'
import type { World } from './world'

export const gameFeatures = createFeatures<World, Phase, Layer>([
  trashRatsFeature,
  passersbyFeature,
  entryDoorFeature,
  crowsFeature,
])
