import type { SaveState } from './state'

interface SpaceChange {
  layout: number
  from: number
  to?: number
  width: number
}

const SPACE_CHANGES: SpaceChange[] = [
  { layout: 2, from: 352, width: 192 },
  { layout: 3, from: 3376, width: 192 },
  { layout: 4, from: 352, width: 752 },
  { layout: 6, from: 0, to: 256, width: 160 },
  { layout: 7, from: 160, to: 416, width: 240 },
  { layout: 8, from: 2432, width: 224 },
  { layout: 9, from: 9620, width: -160 },
  { layout: 10, from: 7520, width: 192 },
  { layout: 11, from: 7712, width: 192 },
  { layout: 12, from: 7904, width: -160 },
  { layout: 13, from: 3072, width: 128 },
  { layout: 13, from: 2432, to: 2656, width: 8352 },
  { layout: 13, from: 2656, to: 3072, width: -224 },
  { layout: 14, from: 2432, width: 224 },
  { layout: 15, from: 9280, width: 640 },
]

const LAST_WITH_CAMPUS_TERMINAL = 4

export function moveOldSpots(save: SaveState, layout: number): SaveState {
  const added = SPACE_CHANGES.filter((space) => space.layout > layout)

  const spots = {
    stash: moved(save.stash, added),
    swordDrop: moved(save.swordDrop, added),
    bundleHeap: moved(save.bundleHeap, added),
  }

  const terminals = layout <= LAST_WITH_CAMPUS_TERMINAL ? withoutCampusTerminal(save) : {}

  return {
    ...save,
    ...spots,
    ...terminals,
  }
}

function withoutCampusTerminal({
  checkpoint,
  litTerminals,
}: SaveState): Pick<SaveState, 'checkpoint' | 'litTerminals'> {
  const laterTerminals = litTerminals.filter((index) => index > 0)

  return {
    checkpoint: Math.max(-1, checkpoint - 1),
    litTerminals: laterTerminals.map((index) => index - 1),
  }
}

function moved<T extends { x: number }>(spot: T | null, added: SpaceChange[]): T | null {
  return spot && { ...spot, x: movedX(spot.x, added) }
}

const movedX = (from: number, added: SpaceChange[]): number => {
  const movedPlace = added.reduce((x, space) => {
    if (x >= space.from && x < (space.to ?? Infinity)) {
      return x + space.width
    }

    return x
  }, from)

  return movedPlace
}
