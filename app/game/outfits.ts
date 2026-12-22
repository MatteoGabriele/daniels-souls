import type { Area } from './level'

export type Outfit = 'rag' | 'swimmer' | 'floater' | 'bartender'
export type ShotKind = 'bone' | 'martini'

export interface OutfitTraits {
  ranged: boolean
  shot: ShotKind
}

export const OUTFIT_TRAITS: Record<Outfit, OutfitTraits> = {
  rag: { ranged: false, shot: 'bone' },
  swimmer: { ranged: false, shot: 'bone' },
  floater: { ranged: false, shot: 'bone' },
  bartender: { ranged: true, shot: 'martini' },
}

export const AREA_OUTFITS: Record<Area, Outfit> = {
  yard: 'swimmer', deck: 'swimmer', bar: 'bartender', pool: 'floater', roof: 'floater', poolDeck: 'floater',
}

export const HORDE_OUTFITS: Outfit[] = ['swimmer', 'floater', 'bartender']
