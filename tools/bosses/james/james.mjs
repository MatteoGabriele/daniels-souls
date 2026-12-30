import { arm } from './arms.mjs'
import { neck, pelvis, torso } from './body.mjs'
import { head } from './head.mjs'
import { leg } from './legs.mjs'

const HEAD = [2, 108, 37]

export function jamesParts(pose) {
  const { breath } = pose
  const lift = ([x, y, z], share = 1) => [x, y + breath * share, z - breath * 0.3 * share]

  return [
    pelvis(),
    torso(lift),
    neck(lift),
    ...head(pose, lift(HEAD)),
    ...leg(1),
    ...leg(-1),
    ...arm(pose.near, 1, lift).map((piece) => ({ ...piece, layer: 'near' })),
    ...arm(pose.far, -1, lift),
  ]
}
