import type { SaveState } from './state'

export const sceneMusic = (save: SaveState) => {
  if (
    save.unmaskedAgent &&
    (save.hasScanner || save.litTerminals.length > 0) &&
    !save.hordeCleared
  ) {
    return 'main'
  }

  return 'organ'
}
