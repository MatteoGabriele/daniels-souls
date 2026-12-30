import { makePose, WALK_FRAMES } from './rig.mjs'

const DUCK_STEPS = 5

const series = (name, count, poseAt) =>
  Array.from({ length: count }, (_, index) => ({ name: `${name}${index}`, pose: poseAt(index) }))

export const POSES = [
  ...series('duck', DUCK_STEPS + 1, (step) => makePose({ crouch: step / DUCK_STEPS })),
  ...series('sneak', WALK_FRAMES, (frame) => makePose({ crouch: 1, step: frame / WALK_FRAMES })),
]
