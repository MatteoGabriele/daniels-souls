import type { BreakableId } from './breakables'
import { MAX_HOTFIXES } from './constants'

export type UpgradeId = 'fist' | 'heart' | 'time' | 'jump'

export interface Upgrade {
  id: UpgradeId
  name: string
  effect: string
  costs: number[]
}

export interface Stash {
  x: number
  y: number
  amount: number
}

export interface SwordDrop {
  x: number
  y: number
  vx: number
  vy: number
  spin: number
  floor: number
  landed: boolean
  age: number
}

export interface BundleHeap {
  x: number
  facing: number
}

export const RELIC_IDS = ['duck', 'glove', 'mug', 'shoes', 'backupDuck'] as const

export type RelicId = (typeof RELIC_IDS)[number]

export const LAYOUT = 15

export interface SaveState {
  layout: number
  cycle: number
  speedrun: boolean
  runTime: number
  souls: number
  upgrades: Record<UpgradeId, number>
  kills: number
  stash: Stash | null
  bossDefeated: boolean
  lostForever: number
  encore: number
  checkpoint: number
  litTerminals: number[]
  foundSouls: number[]
  swordDrop: SwordDrop | null
  hasSword: boolean
  heroForm: boolean
  hordeCleared: boolean
  heardSoul: boolean
  hasScanner: boolean
  heardWarning: boolean
  metJames: boolean
  jamesTalks: number
  fogCleared: boolean
  unmaskedAgent: boolean
  eruptedAt: number | null
  trapdoorOpen: boolean
  hasCat: boolean
  ventOpen: boolean
  broken: BreakableId[]
  brokenPackages: number[]
  liftOpen: boolean
  rackOpen: boolean
  metPineapple: boolean
  veilDown: boolean
  foundPlush: boolean
  padBare: boolean
  ladderDown: boolean
  crabDefeated: boolean
  bundleHeap: BundleHeap | null
  ventsOn: boolean
  relics: RelicId[]
}

export const UPGRADES: Upgrade[] = [
  { id: 'fist', name: 'Strict Mode', effect: 'Harder punches', costs: [4, 8, 14] },
  { id: 'heart', name: 'Error Boundary', effect: '+1 heart', costs: [4, 8, 14] },
  { id: 'time', name: 'Hot Reload', effect: 'Nitro fills faster', costs: [5, 10, 16] },
  { id: 'jump', name: 'Vite', effect: 'Double jump', costs: [6] },
]

const FIST_DAMAGE = [1, 1.5, 2, 3]

export function createSaveState(): SaveState {
  return {
    layout: LAYOUT,
    cycle: 0,
    speedrun: false,
    runTime: 0,
    souls: 0,
    upgrades: { fist: 0, heart: 0, time: 0, jump: 0 },
    kills: 0,
    stash: null,
    bossDefeated: false,
    lostForever: 0,
    encore: 0,
    checkpoint: -1,
    litTerminals: [],
    foundSouls: [],
    swordDrop: null,
    hasSword: false,
    heroForm: false,
    hordeCleared: false,
    heardSoul: false,
    hasScanner: false,
    heardWarning: false,
    metJames: false,
    jamesTalks: 0,
    fogCleared: false,
    unmaskedAgent: false,
    eruptedAt: null,
    trapdoorOpen: false,
    hasCat: false,
    ventOpen: false,
    broken: [],
    brokenPackages: [],
    liftOpen: false,
    rackOpen: false,
    metPineapple: false,
    veilDown: false,
    foundPlush: false,
    padBare: false,
    ladderDown: false,
    crabDefeated: false,
    bundleHeap: null,
    ventsOn: false,
    relics: [],
  }
}

const hasRelic = (save: SaveState, id: RelicId) => save.relics.includes(id)

export const punchDamage = (save: SaveState) => FIST_DAMAGE[save.upgrades.fist] ?? 3
export const damageTaken = (save: SaveState) => (save.heroForm ? 0.5 : 1)

export const maxHealth = (save: SaveState) =>
  5 + save.upgrades.heart + Number(hasRelic(save, 'mug'))

export const maxHotfixes = (save: SaveState) => MAX_HOTFIXES + Number(hasRelic(save, 'duck'))
export const hasBackupDuck = (save: SaveState) => hasRelic(save, 'backupDuck')
export const hasRedShoes = (save: SaveState) => hasRelic(save, 'shoes')
export const runSpeed = (save: SaveState) => (hasRedShoes(save) ? 122 : 92)
export const hasForcePush = (save: SaveState) => hasRelic(save, 'glove')
export const encoreGoal = (save: SaveState) => 8 - save.upgrades.time
export const hasDoubleJump = (save: SaveState) => import.meta.dev || save.upgrades.jump >= 1

export function upgradeCost(save: SaveState, upgrade: Upgrade): number | undefined {
  return upgrade.costs[save.upgrades[upgrade.id]]
}
