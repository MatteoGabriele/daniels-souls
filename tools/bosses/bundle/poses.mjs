import { REST } from './bundle.mjs'

const TURN = Math.PI * 2
const LOOP = 8

const loop = (poseAt) =>
  Array.from({ length: LOOP }, (_, index) => poseAt((index / LOOP) * TURN, index / LOOP))

const STRIDE = { stand: 0.625, long: 8, high: 7 }

function step(time) {
  const share = time % 1

  if (share < STRIDE.stand) {
    return [-STRIDE.long + (share / STRIDE.stand) * STRIDE.long * 2, 0]
  }

  const swing = (share - STRIDE.stand) / (1 - STRIDE.stand)

  return [STRIDE.long - swing * STRIDE.long * 2, Math.sin(swing * Math.PI) * STRIDE.high]
}

const AHEAD = [-0.55, 0]

const HOOK = [
  { tip: -0.07, lag: 3, arm: [-60, 46, -0.15], look: [-0.5, 0] },
  { tip: -0.14, dx: 4, lag: 5, arm: [-40, 76, -0.35, [-54, 74]], look: AHEAD, gape: -2 },
  { tip: -0.15, dx: 5, lag: 6, arm: [-38, 79, -0.48, [-54, 76]], look: AHEAD, gape: -3 },
  { tip: -0.15, dx: 5, lag: 6, arm: [-41, 78, -0.24, [-54, 76]], look: AHEAD, gape: -3 },
  {
    tip: -0.02,
    dx: -2,
    lag: -2,
    arm: [-74, 60, 0.35, [-62, 72]],
    isTorn: true,
    reach: 0.12,
    gape: 4,
    look: AHEAD,
  },
  {
    tip: 0.13,
    dx: -7,
    lag: -7,
    arm: [-74, 30, 0.04, [-66, 54]],
    isTorn: true,
    reach: 1.5,
    gape: 6,
    look: AHEAD,
  },
  {
    tip: 0.14,
    dx: -7,
    lag: -5,
    arm: [-73, 29, 0.02, [-66, 54]],
    isTorn: true,
    reach: 1.35,
    gape: 6,
    look: AHEAD,
  },
  { tip: 0.08, dx: -4, lag: 3, arm: [-69, 27, -0.05], isTorn: true, reach: 0.3, gape: 2 },
  { tip: 0.02, dx: -1, lag: 2, arm: [-65, 29, 0.05] },
]

const HEEL = [48, 0]
const TOE = [-33, 0]

const TOPPLE_POSES = [
  { tip: -0.06, pivot: HEEL, lag: 5, arm: [-58, 38, -0.1], look: [-0.3, 0.3] },
  { tip: 0.06, pivot: TOE, lag: -3, arm: [-68, 32, 0.15] },
  { tip: -0.13, pivot: HEEL, lag: 8, arm: [-52, 52, -0.25], look: [-0.2, 0.4], lid: 0, gape: 2 },
  { tip: -0.15, pivot: HEEL, lag: 9, arm: [-48, 58, -0.35], look: [-0.2, 0.4], lid: 0, gape: 3 },
  { tip: 0.2, pivot: TOE, lag: -4, arm: [-78, 44, 0.3], look: [-0.5, -0.2], gape: 5 },
  { tip: 0.62, pivot: TOE, lag: -7, arm: [-108, 40, 0.6, [-92, 62]], look: [-0.5, -0.2], gape: 7 },
  { tip: 1.2, pivot: TOE, dy: -2, arm: [-122, 11, 0.12, [-112, 30]], gape: 7, look: [-0.5, -0.2] },
  { tip: 1.26, pivot: TOE, lag: 3, dy: -4, arm: [-122, 8.8, 0, [-114, 26]], gape: 2, lid: 0.75 },
  { tip: 1.22, pivot: TOE, lag: 1, dy: -3, arm: [-122, 8.8, 0, [-114, 26]], lid: 0.7 },
  { tip: 0.85, pivot: TOE, lag: 3, arm: [-108, 14, 0.2, [-98, 42]], gape: 1 },
  { tip: 0.4, pivot: TOE, lag: 5, arm: [-86, 24, 0.2], gape: 1 },
  { tip: 0.05, pivot: TOE, lag: 6, arm: [-66, 30, 0] },
]

const TOPPLE = TOPPLE_POSES.map((pose) => ({ ...pose, isStiff: true }))

const SPIT = [
  { tip: -0.06, dy: 1, lag: 3, gape: -2, lid: 0.55 },
  { tip: -0.13, dy: 2, dx: 3, lag: 5, gape: -5, lid: 0.85 },
  { tip: -0.14, dy: 1, dx: 4, lag: 3, gape: -5, lid: 0.85 },
  { tip: 0.1, dy: -2, dx: -4, lag: -6, gape: 8, lid: 0, look: [-0.5, 0] },
  { tip: 0.13, dy: -3, dx: -5, lag: -4, gape: 9, lid: 0.05, look: [-0.5, 0] },
  { tip: 0.1, dy: -2, dx: -4, lag: -6, gape: 7, lid: 0.1, look: [-0.5, 0] },
  { tip: 0.03, lag: 2, gape: 2 },
]

const falls = [0.12, 0.3, 0.5, 0.72, 0.95, 1.25, 1.6]

const FALL = [
  { gape: 6, lid: -0.1, tip: -0.05, lag: 3 },
  { gape: 7, lid: -0.1, tip: 0.08, dy: -4, lag: -5 },
  ...falls.map((fall) => ({ fall })),
]

const walkPose = (time, share) => ({
  feet: {
    boxes: step(share),
    cables: step(share + 0.5),
    poster: step(share + 0.3),
    lamp: step(share + 0.8),
  },
  tip: Math.sin(time) * 0.075,
  dy: Math.abs(Math.sin(time)) * 1.8 - 1,
  lag: Math.sin(time - 0.9) * 5,
  arm: [
    REST[0] + Math.sin(time - 0.6) * 5,
    27 + Math.cos(time * 2) * 2,
    Math.sin(time - 0.8) * 0.16,
  ],
})

const CLIPS = {
  idle: loop((time) => ({ time })),
  walk: loop(walkPose),
  hook: HOOK,
  topple: TOPPLE,
  spit: SPIT,
  fall: FALL,
  heap: [{ fall: 1.6, hasBox: false }],
}

const SIDES = ['left', 'right']

export const BUNDLE_CLIPS = Object.fromEntries(
  SIDES.flatMap((side) => {
    const sideClips = Object.entries(CLIPS).map(([name, poses]) => {
      const sideName = side === 'left' ? 'Left' : 'Right'

      return [`${name}${sideName}`, poses.map((pose) => ({ ...pose, side }))]
    })

    return sideClips
  }),
)
