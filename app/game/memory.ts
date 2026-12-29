import { readStored, writeStored } from '../utils/localStore'
import { moveOldSpots } from './saveLayout'
import { createSaveState, LAYOUT, RELIC_IDS, type SaveState } from './state'
import { createTips, type Tips } from './tips'

const SAVE_KEY = 'daniels-souls:save'
const FINISHED_KEY = 'daniels-souls:finished'
const TIPS_KEY = 'daniels-souls:tips'
const LONG_AGO = -1000

export interface Recorder<T> {
  restart: (value: T) => void
  record: (value: T) => void
}

type Shape = Record<string, unknown>

const isShape = (value: unknown): value is Shape => typeof value === 'object' && value !== null && !Array.isArray(value)

function isLike(value: unknown, example: unknown): boolean {
  if (Array.isArray(example)) return Array.isArray(value)
  if (isShape(example)) return isShape(value) && Object.entries(example).every(([key, part]) => isLike(value[key], part))
  return typeof value === typeof example
}

function restore<T extends object>(stored: Shape, defaults: T, examples: Shape = {}): T {
  const known = Object.entries(defaults).filter(([key, fallback]) => isLike(stored[key], examples[key] ?? fallback))
  return { ...defaults, ...Object.fromEntries(known.map(([key]) => [key, stored[key]])) }
}

const NULLABLE_EXAMPLES = {
  stash: { x: 0, y: 0, amount: 0 },
  swordDrop: { x: 0, y: 0, vx: 0, vy: 0, spin: 0, floor: 0, landed: false, age: 0 },
  bundleHeap: { x: 0, facing: 1 },
  eruptedAt: 0,
}

function readSave(key: string): SaveState | null {
  const stored = readStored(key)
  if (!isShape(stored)) return null
  const save = restore(stored, createSaveState(), NULLABLE_EXAMPLES)
  const relics = RELIC_IDS.filter((id) => save.relics.includes(id))
  return { ...moveOldSpots(save, typeof stored.layout === 'number' ? stored.layout : 1), layout: LAYOUT, relics, eruptedAt: save.eruptedAt === null ? null : LONG_AGO }
}

export const loadSave = () => readSave(SAVE_KEY)
export const loadFinished = () => readSave(FINISHED_KEY)

export function recordFinished(save: SaveState): void {
  const known = loadFinished()
  if (known && (save.speedrun || save.cycle < known.cycle)) return
  writeStored(FINISHED_KEY, JSON.stringify(save))
}

export function loadTips(): Tips {
  const stored = readStored(TIPS_KEY)
  return isShape(stored) ? restore(stored, createTips()) : createTips()
}

function createRecorder<T>(key: string): Recorder<T> {
  let last = ''
  return {
    restart: (value) => {
      last = JSON.stringify(value)
    },
    record: (value) => {
      const text = JSON.stringify(value)
      if (text === last) return
      last = text
      writeStored(key, text)
    },
  }
}

export const createSaveRecorder = () => createRecorder<SaveState>(SAVE_KEY)
export const createTipsRecorder = () => createRecorder<Tips>(TIPS_KEY)
