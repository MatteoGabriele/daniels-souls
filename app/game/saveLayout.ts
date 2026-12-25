import type { SaveState } from './state'

interface AddedSpace {
  layout: number
  from: number
  to?: number
  width: number
}

const ADDED_SPACES: AddedSpace[] = [
  { layout: 2, from: 352, width: 192 },
  { layout: 3, from: 3376, width: 192 },
  { layout: 4, from: 352, width: 752 },
  { layout: 6, from: 0, to: 256, width: 160 },
  { layout: 7, from: 160, to: 416, width: 240 },
]

const LAST_WITH_CAMPUS_TERMINAL = 4

export function moveOldSpots(save: SaveState, layout: number): SaveState {
  const added = ADDED_SPACES.filter((space) => space.layout > layout)
  const spots = { stash: moved(save.stash, added), swordDrop: moved(save.swordDrop, added) }
  return { ...save, ...spots, ...(layout <= LAST_WITH_CAMPUS_TERMINAL ? withoutCampusTerminal(save) : {}) }
}

function withoutCampusTerminal({ checkpoint, litTerminals }: SaveState): Pick<SaveState, 'checkpoint' | 'litTerminals'> {
  return { checkpoint: Math.max(-1, checkpoint - 1), litTerminals: litTerminals.filter((index) => index > 0).map((index) => index - 1) }
}

function moved<T extends { x: number }>(spot: T | null, added: AddedSpace[]): T | null {
  return spot && { ...spot, x: added.reduce((x, space) => (x >= space.from && x < (space.to ?? Infinity) ? x + space.width : x), spot.x) }
}
