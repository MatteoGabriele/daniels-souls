export interface Tips {
  walk: boolean
  dialogue: boolean
  signs: boolean
  heal: boolean
  stash: boolean
}

export const createTips = (): Tips => ({ walk: false, dialogue: false, signs: false, heal: false, stash: false })
