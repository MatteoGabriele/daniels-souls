import type { World } from './world'

export interface Gait {
  sprint: number
  base: number
  gain: number
  acceleration: number
  stroll: number
  crouch: number
  pounceCrouch: number
  landTime: number
  carry: number
  heel: number
  near: number
  followReach: number
  lazyReach: number
  far: number
  pounceRange: number
  pounceHeight: number
  toyReach: number
}

export const SKID_SPEED = 30

const HOUSE_CAT: Gait = {
  sprint: 180,
  base: 25,
  gain: 4.5,
  acceleration: 950,
  stroll: 32,
  crouch: 0.08,
  pounceCrouch: 0.06,
  landTime: 0.08,
  carry: 0.4,
  heel: 0,
  near: 44,
  followReach: 40,
  lazyReach: 64,
  far: 48,
  pounceRange: 36,
  pounceHeight: 20,
  toyReach: 5,
}

const BIG_CAT: Gait = {
  sprint: 230,
  base: 18,
  gain: 3,
  acceleration: 480,
  stroll: 26,
  crouch: 0.16,
  pounceCrouch: 0.24,
  landTime: 0.16,
  carry: 0.55,
  heel: 22,
  near: 64,
  followReach: 72,
  lazyReach: 90,
  far: 96,
  pounceRange: 84,
  pounceHeight: 30,
  toyReach: 19,
}

export const isBigCat = (world: World) => world.save.heroForm
export const gaitOf = (world: World): Gait => (isBigCat(world) ? BIG_CAT : HOUSE_CAT)
