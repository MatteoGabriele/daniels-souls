import { bundleParts } from './bundle/bundle.mjs'
import { BUNDLE_MATERIALS } from './bundle/colors.mjs'
import { PAPER_CLIPS, paperParts } from './bundle/paper.mjs'
import { BUNDLE_CLIPS } from './bundle/poses.mjs'
import { JAMES_LAMP, JAMES_STYLE } from './james/light.mjs'
import { JAMES_MATERIALS } from './james/materials.mjs'
import { jamesParts } from './james/james.mjs'
import { JAMES_CLIPS } from './james/poses.mjs'
import { KING_CLIPS } from './kingPoses.mjs'
import { KING_MATERIALS, kingParts } from './king.mjs'
import { BOSS_SIZE, BOSS_STYLE } from './style.mjs'
import { SUN_CLIPS, SUN_MATERIALS } from './sun.mjs'

export const models = {
  king: {
    clips: KING_CLIPS,
    partsOf: kingParts,
    materials: KING_MATERIALS,
    view: {
      width: 156,
      height: 92,
      footX: 78,
      footY: 80,
      tilt: 0.3,
      scale: BOSS_SIZE.sub,
      style: BOSS_STYLE,
    },
  },
  sun: {
    clips: SUN_CLIPS,
    partsOf: (parts) => parts,
    materials: SUN_MATERIALS,
    view: {
      width: 74,
      height: 74,
      footX: 37,
      footY: 72,
      tilt: 0,
      scale: BOSS_SIZE.main,
      style: BOSS_STYLE,
    },
  },
  bundle: {
    clips: BUNDLE_CLIPS,
    partsOf: bundleParts,
    materials: BUNDLE_MATERIALS,
    view: {
      width: 264,
      height: 118,
      footX: 132,
      footY: 118,
      tilt: 0,
      scale: BOSS_SIZE.sub,
      style: BOSS_STYLE,
    },
  },
  bundlePaper: {
    clips: PAPER_CLIPS,
    partsOf: paperParts,
    materials: BUNDLE_MATERIALS,
    view: {
      width: 24,
      height: 24,
      footX: 12,
      footY: 20,
      tilt: 0,
      scale: BOSS_SIZE.sub,
      style: BOSS_STYLE,
    },
  },
  james: {
    clips: JAMES_CLIPS,
    partsOf: jamesParts,
    materials: JAMES_MATERIALS,
    layers: ['near'],
    view: {
      width: 200,
      height: 144,
      footX: 116,
      footY: 138,
      tilt: 0.06,
      scale: BOSS_SIZE.main,
      lamp: JAMES_LAMP,
      style: JAMES_STYLE,
    },
  },
}
