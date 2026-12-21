import { MAX_CROSSES } from './constants'
import type { UpgradeId } from './state'

export type GameMode = 'start' | 'play' | 'pause' | 'dead' | 'menu' | 'end'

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
  voice: number
  voicePulse: number
  encore: number
  encoreGoal: number
  crosses: number
  toast: string
  toastVisible: boolean
  prompt: string
  bossVisible: boolean
  bossName: string
  bossHealth: number
  bubble: Bubble
  bossBubble: Bubble
  bouncerBubble: Bubble
  progress: number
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
    voice: 0,
    voicePulse: 0,
    encore: 0,
    encoreGoal: 8,
    crosses: MAX_CROSSES,
    toast: '',
    toastVisible: false,
    prompt: '',
    bossVisible: false,
    bossName: '',
    bossHealth: 1,
    bubble: hiddenBubble(),
    bossBubble: { ...hiddenBubble(), text: 'I am the solo.' },
    bouncerBubble: hiddenBubble(),
    progress: 0,
    deathLine: '',
    endStats: '',
    upgrades: [],
    musicOn: true,
    soundOn: true,
  }
}
