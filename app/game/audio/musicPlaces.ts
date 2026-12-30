import { clamp, shareBetween } from '#engine/math'
import { TILE } from '../constants'
import { areaAt, boomboxSpot, DUCTS, RETURN_DUCT, sewerHatch, SHAFT_COL } from '../level'
import type { BoomboxSound } from './boombox'
import { viewport } from '../viewport'

export interface SoundMix {
  music: number
  ambience: number
  party?: BoomboxSound
}

const PARTY_RANGE = 860
const PARTY_IN_DUCT = 0.4
const PARTY_FADES_AT = 0.7
export const MUSIC_ONLY: SoundMix = { music: 1, ambience: 0 }
const AMBIENCE_ONLY: SoundMix = { music: 0, ambience: 1 }

const share = (x: number, from: number, to: number) =>
  Math.round(shareBetween(x, from, to) * 100) / 100

export function soundMixAt(x: number): SoundMix {
  const area = areaAt(x)

  if (area === 'duct') {
    return ductMix(x)
  }

  if (area === 'sewer') {
    return sewerMix(x)
  }

  if (area === 'service' || area === 'watchRoom') {
    return AMBIENCE_ONLY
  }

  if (area === 'archive') {
    return { ...AMBIENCE_ONLY, party: partyAt(x) }
  }

  return MUSIC_ONLY
}

function sewerMix(x: number): SoundMix {
  const music = share(x, sewerHatch.x + 30, SHAFT_COL * TILE)

  return { music, ambience: 1 - music }
}

function partyAt(x: number): BoomboxSound {
  const offset = boomboxSpot.x - x

  return {
    nearness: Math.max(0.05, 1 - Math.abs(offset) / PARTY_RANGE),
    side: clamp(offset / viewport.width, -1, 1),
  }
}

function ductMix(x: number): SoundMix {
  const duct = DUCTS.find(({ left, right }) => x >= left * TILE && x < (right + 1) * TILE)

  if (!duct) {
    return AMBIENCE_ONLY
  }

  const ambience = share(x, (duct.left + 1) * TILE, duct.exit * TILE)

  if (duct !== RETURN_DUCT) {
    return { music: 1 - ambience, ambience }
  }

  const party = { nearness: share(ambience, PARTY_FADES_AT, 1) * PARTY_IN_DUCT, side: 1 }

  return { music: 1 - share(ambience, 0, PARTY_FADES_AT), ambience, party }
}
