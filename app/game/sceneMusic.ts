import type { SaveState } from './state'

export const sceneMusic = (save: SaveState) => (save.unmaskedAgent && (save.hasScanner || save.litTerminals.length > 0) && !save.hordeCleared ? 'main' : 'organ')
