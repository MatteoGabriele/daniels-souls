const FULL_TURN = Math.PI * 2
const CLAW_LENGTH = 36

const mix = (from, to, share) => from + (to - from) * share

const blend = (from, to, share) => {
  const keys = ['dx', 'dy', 'open', 'mad']

  const claws = from.claws.map((claw, side) =>
    Object.fromEntries(
      Object.keys(claw).map((key) => [key, mix(claw[key], to.claws[side][key], share)]),
    ),
  )

  return {
    ...Object.fromEntries(keys.map((key) => [key, mix(from[key], to[key], share)])),
    claws,
  }
}

const cycle = (count, pose) =>
  Array.from({ length: count }, (_, index) => pose((index / count) * FULL_TURN))

const mirrored = (pose) => ({
  ...pose,
  dx: -pose.dx,
  claws: [...pose.claws].reverse().map((claw) => ({ ...claw, x: -claw.x, bend: -claw.bend })),
})

const rest = (time, extra = {}) => {
  const sides = [-1, 1]

  const claws = sides.map((side) => ({
    x: side * 43,
    y: 14 + Math.sin(time + side) * 1.3,
    z: 28,
    angle: -0.22 + Math.sin(time + side * 0.8) * 0.06,
    bend: side,
  }))

  return {
    dx: 0,
    dy: Math.sin(time) * 0.9,
    open: 0.42 + Math.sin(time) * 0.2,
    mad: 0,
    claws,
    ...extra,
  }
}

const raised = (shake) => ({
  dx: -5,
  dy: 1.5 + shake * 0.5,
  open: 0.85,
  mad: 1,
  claws: [
    { x: -39, y: 47 + shake, z: 18, angle: 0.06, bend: -1 },
    { x: 33, y: 48 + shake, z: 18, angle: 0.06, bend: 1 },
  ],
})

const threat = (time) => {
  const sides = [-1, 1]

  const claws = sides.map((side) => ({
    x: side * 40,
    y: 36 + Math.sin(time + side) * 2,
    z: 20,
    angle: 0.02,
    bend: side,
  }))

  return {
    dx: 0,
    dy: 1,
    open: 0.55 + Math.sin(time) * 0.35,
    mad: 1,
    claws,
  }
}

const farClaw = {
  swing: { x: 52, y: 46, z: 20, angle: 1.35, bend: 1 },
  down: { x: 54, y: CLAW_LENGTH + 1, z: 15, angle: 2.95, bend: 1 },
}

const nearClaw = {
  swing: { x: 4, y: 50, z: 27, angle: -1.2, bend: -1 },
  down: { x: 28, y: CLAW_LENGTH + 3, z: 26, angle: -2.95, bend: -1 },
}

function smash(strikes) {
  const at = (key) => {
    const claws = [nearClaw, farClaw]

    return claws.map((claw, index) => (strikes[index] ? claw[key] : raised(0).claws[index]))
  }

  return [
    { dx: 5, dy: -1, open: 0.45, mad: 1, claws: at('swing') },
    { dx: 12, dy: -3, open: 0.12, mad: 1, claws: at('down') },
  ]
}

function wave(time) {
  const pose = rest(time, { lid: 1 })

  pose.claws[1] = { x: 40, y: 42, z: 20, angle: 0.15 + Math.sin(time * 2) * 0.35, bend: 1 }

  return pose
}

function attackClips() {
  const [swing, down] = smash([true, true])

  const lifted = {
    ...blend(down, rest(0), 0.5),
    claws: [
      { x: -6, y: 34, z: 27, angle: -1.3, bend: -1 },
      { x: 48, y: 28, z: 24, angle: 1.2, bend: 1 },
    ],
  }

  const raisedBit = blend(rest(0), raised(0), 0.35)
  const raisedMost = blend(rest(0), raised(0), 0.8)

  return {
    raise: [raisedBit, raisedMost],
    hold: [raised(0), raised(1.2)],
    far: smash([false, true]),
    near: smash([true, false]),
    both: [swing, down, { ...down, dy: -2 }],
    lift: [lifted],
  }
}

const attacks = Object.entries(attackClips())
const rightAttacks = attacks.map(([name, poses]) => [`${name}Right`, poses])
const leftAttacks = attacks.map(([name, poses]) => [`${name}Left`, poses.map(mirrored)])

const FIGHT_CLIPS = {
  fightIdle: cycle(8, (time) => rest(time)),
  walk: cycle(8, (time) => rest(time, { step: time })),
  fightThreat: cycle(4, threat),
  leap: [{ ...raised(0), dx: 0, dangle: 6 }],
  ...Object.fromEntries(rightAttacks),
  ...Object.fromEntries(leftAttacks),
}

const withBareFoot = (clips) => {
  const bareClips = Object.entries(clips).map(([name, poses]) => [
    name,
    poses.map((pose) => ({ ...pose, isBare: true })),
  ])

  return Object.fromEntries(bareClips)
}

export const KING_CLIPS = {
  idle: cycle(8, (time) => rest(time)),
  happy: cycle(8, (time) => rest(time, { lid: 1 })),
  wave: cycle(8, wave),
  grumpy: cycle(8, (time) => rest(time, { lid: 0.5 })),
  threat: cycle(4, threat),
  ...withBareFoot(FIGHT_CLIPS),
}
