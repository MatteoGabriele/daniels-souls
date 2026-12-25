import type { SaveState } from './state'

interface AddedSpace {
  layout: number
  from: number
  width: number
}

const ADDED_SPACES: AddedSpace[] = [
  { layout: 2, from: 352, width: 192 },
  { layout: 3, from: 3376, width: 192 },
]

export function moveOldSpots(save: SaveState, layout: number): SaveState {
  const added = ADDED_SPACES.filter((space) => space.layout > layout)
  return { ...save, stash: moved(save.stash, added), swordDrop: moved(save.swordDrop, added) }
}

function moved<T extends { x: number }>(spot: T | null, added: AddedSpace[]): T | null {
  return spot && { ...spot, x: added.reduce((x, space) => (x >= space.from ? x + space.width : x), spot.x) }
}
