import { sounds } from './audio/sounds'
import { isHoldingStill, startReveal, type James } from './james'

export interface JamesTrick {
  isFinding: boolean
  isReady: boolean
  leadsToLift: boolean
  goneFor: number | null
}

type Step = (dt: number) => void

const VANISH = 3.15
const HANDS_OPEN = 3.5
const LIFT_HANDS = 4.4
const PAUSE = 1
const SCENE_TIME = 1.8

export const createTrick = (): JamesTrick => ({
  isFinding: false,
  isReady: false,
  leadsToLift: true,
  goneFor: null,
})

export const createFindTrick = (): JamesTrick => ({
  isFinding: true,
  isReady: false,
  leadsToLift: false,
  goneFor: null,
})

export const isJamesTrick = ({ james }: { james: James }) => {
  return (
    james.reveal !== null ||
    (james.trick !== null && (james.trick.goneFor === null || james.trick.goneFor < SCENE_TIME))
  )
}

export function updateTrick(james: James, trick: JamesTrick, dt: number, step: Step): void {
  if (!trick.isReady) {
    trick.isReady = !trick.isFinding && isHoldingStill(james)

    if (!trick.isReady) {
      step(dt)
    }
  } else if (trick.goneFor === null) {
    squeezeAway(james, trick, dt, step)
  } else {
    openHands(james, trick, trick.goneFor + dt, dt, step)
  }
}

function squeezeAway(james: James, trick: JamesTrick, dt: number, step: Step): void {
  step(dt)

  if (james.work < VANISH) {
    return
  }

  trick.goneFor = 0
  sounds.packageVanish()
}

function openHands(james: James, trick: JamesTrick, goneFor: number, dt: number, step: Step): void {
  trick.goneFor = goneFor

  if (james.work >= HANDS_OPEN) {
    if (goneFor < PAUSE) {
      return
    }

    if (trick.leadsToLift) {
      startReveal(james)

      return
    }

    james.work = Math.max(james.work, LIFT_HANDS)
  }

  step(dt)
}
