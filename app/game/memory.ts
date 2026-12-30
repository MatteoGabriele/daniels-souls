import { createRecorder, isRecord, readStored, restore, writeStored } from '#engine/storage'
import { moveOldSpots } from './saveLayout'
import { createSaveState, LAYOUT, RELIC_IDS, type SaveState } from './state'
import { createTips, type Tips } from './tips'

const SAVE_KEY = 'daniels-souls:save'
const FINISHED_KEY = 'daniels-souls:finished'
const TIPS_KEY = 'daniels-souls:tips'
const LONG_AGO = -1000

const NULLABLE_EXAMPLES = {
  stash: { x: 0, y: 0, amount: 0 },
  swordDrop: { x: 0, y: 0, vx: 0, vy: 0, spin: 0, floor: 0, landed: false, age: 0 },
  bundleHeap: { x: 0, facing: 1 },
  eruptedAt: 0,
}

function readSave(key: string): SaveState | null {
  const stored = readStored(key)

  if (!isRecord(stored)) {
    return null
  }

  const save = restore(stored, createSaveState(), NULLABLE_EXAMPLES)
  const relics = RELIC_IDS.filter((id) => save.relics.includes(id))

  const layout = typeof stored.layout === 'number' ? stored.layout : 1

  return {
    ...moveOldSpots(save, layout),
    layout: LAYOUT,
    relics,
    eruptedAt: save.eruptedAt === null ? null : LONG_AGO,
  }
}

export const loadSave = () => readSave(SAVE_KEY)
export const loadFinished = () => readSave(FINISHED_KEY)

export function recordFinished(save: SaveState): void {
  const known = loadFinished()

  if (known && (save.speedrun || save.cycle < known.cycle)) {
    return
  }

  writeStored(FINISHED_KEY, JSON.stringify(save))
}

export function loadTips(): Tips {
  const stored = readStored(TIPS_KEY)

  return isRecord(stored) ? restore(stored, createTips()) : createTips()
}

export const createSaveRecorder = () => createRecorder<SaveState>(SAVE_KEY)
export const createTipsRecorder = () => createRecorder<Tips>(TIPS_KEY)
