import { MAX_CROSSES } from './constants'
import type { UpgradeId } from './state'

export type GameMode = 'start' | 'play' | 'pause' | 'dead' | 'rest' | 'menu' | 'end'

export interface Bubble {
  text: string
  x: number
  y: number
  visible: boolean
}

export interface UpgradeOption {
  id: UpgradeId
  name: string
  effect: string
  level: number
  maxLevel: number
  cost: number | null
  affordable: boolean
}

export interface HudState {
  mode: GameMode
  health: number
  maxHealth: number
  souls: number
  soulPulse: number
  encore: number
  encoreGoal: number
  crosses: number
  canHeal: boolean
  toast: string
  toastVisible: boolean
  caption: string
  cinematic: boolean
  prompt: string
  bossVisible: boolean
  bossName: string
  bossHealth: number
  bubble: Bubble
  bossBubble: Bubble
  deathLine: string
  endStats: string
  upgrades: UpgradeOption[]
  musicOn: boolean
  soundOn: boolean
}

const hiddenBubble = (): Bubble => ({ text: '', x: 0, y: 0, visible: false })

export function createHudState(): HudState {
  return {
    mode: 'start',
    health: 5,
    maxHealth: 5,
    souls: 0,
    soulPulse: 0,
    encore: 0,
    encoreGoal: 8,
    crosses: MAX_CROSSES,
    canHeal: false,
    toast: '',
    toastVisible: false,
    caption: '',
    cinematic: false,
    prompt: '',
    bossVisible: false,
    bossName: '',
    bossHealth: 1,
    bubble: hiddenBubble(),
    bossBubble: { ...hiddenBubble(), text: 'Kneel, careless one.' },
    deathLine: '',
    endStats: '',
    upgrades: [],
    musicOn: true,
    soundOn: true,
  }
}
