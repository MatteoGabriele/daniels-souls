export interface Tips {
  dialogue: boolean
  heal: boolean
  drop: boolean
  stash: boolean
}

export const createTips = (): Tips => ({ dialogue: false, heal: false, drop: false, stash: false })
