export interface Tips {
  dialogue: boolean
  heal: boolean
  stash: boolean
}

export const createTips = (): Tips => ({ dialogue: false, heal: false, stash: false })
