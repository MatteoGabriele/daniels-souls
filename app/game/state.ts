export type UpgradeId = 'fist' | 'heart' | 'time' | 'speed'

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

export interface SaveState {
  voice: number
  upgrades: Record<UpgradeId, number>
  kills: number
  stash: Stash | null
  bossDefeated: boolean
  lostForever: number
  encore: number
  checkpoint: number
  foundVoice: number[]
  swordDrop: SwordDrop | null
  hasSword: boolean
  hordeCleared: boolean
  brokenWalls: number[]
  heardVoice: boolean
}

export const UPGRADES: Upgrade[] = [
  { id: 'fist', name: "I'm Your Man", effect: 'Harder punches', costs: [4, 8, 14] },
  { id: 'heart', name: 'Heal the Pain', effect: '+1 heart', costs: [4, 8, 14] },
  { id: 'time', name: 'Praying for Time', effect: 'Encore fills faster', costs: [5, 10, 16] },
  { id: 'speed', name: 'Fastlove', effect: 'Lv1 double jump · Lv2 speed', costs: [6, 12] },
]

export function createSaveState(): SaveState {
  return {
    voice: 0,
    upgrades: { fist: 0, heart: 0, time: 0, speed: 0 },
    kills: 0,
    stash: null,
    bossDefeated: false,
    lostForever: 0,
    encore: 0,
    checkpoint: 0,
    foundVoice: [],
    swordDrop: null,
    hasSword: false,
    hordeCleared: false,
    brokenWalls: [],
    heardVoice: false,
  }
}

export const punchDamage = (save: SaveState) => [1, 1.5, 2, 3][save.upgrades.fist] ?? 3
export const maxHealth = (save: SaveState) => 5 + save.upgrades.heart
export const encoreGoal = (save: SaveState) => 8 - save.upgrades.time
export const hasDoubleJump = (save: SaveState) => save.upgrades.speed >= 1
export const speedBonus = (save: SaveState) => (save.upgrades.speed >= 2 ? 1.15 : 1)

export function upgradeCost(save: SaveState, upgrade: Upgrade): number | undefined {
  return upgrade.costs[save.upgrades[upgrade.id]]
}
