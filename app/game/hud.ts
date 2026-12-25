import { MAX_HOTFIXES } from './constants'
import { createScout, type Scout } from './scout'
import type { UpgradeId } from './state'

export const BOSS_NAME = 'The Hallucinated Sun'

export type GameMode = 'start' | 'play' | 'pause' | 'dead' | 'rest' | 'menu' | 'end'

export interface Bubble {
  text: string
  x: number
  y: number
  visible: boolean
}

export interface Marker {
  x: number
  y: number
  visible: boolean
}

export interface Dialogue {
  speaker: string
  text: string
  shown: number
  visible: boolean
  learned: boolean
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
  cycle: number
  speedrun: boolean
  runTime: number
  health: number
  maxHealth: number
  souls: number
  soulPulse: number
  encore: number
  encoreGoal: number
  hotfixes: number
  canHeal: boolean
  toast: string
  toastVisible: boolean
  cinematic: boolean
  walked: boolean
  skippable: boolean
  prompt: string
  action: Marker
  bossVisible: boolean
  bossName: string
  bossHealth: number
  bubble: Bubble
  bossBubble: Bubble
  dialogue: Dialogue
  scout: Scout
  deathLine: string
  endStats: string
  upgrades: UpgradeOption[]
  musicOn: boolean
  soundOn: boolean
}

const hiddenBubble = (text = ''): Bubble => ({ text, x: 0, y: 0, visible: false })

export function createHudState(): HudState {
  return {
    mode: 'start',
    cycle: 0,
    speedrun: false,
    runTime: 0,
    health: 5,
    maxHealth: 5,
    souls: 0,
    soulPulse: 0,
    encore: 0,
    encoreGoal: 8,
    hotfixes: MAX_HOTFIXES,
    canHeal: false,
    toast: '',
    toastVisible: false,
    cinematic: false,
    walked: false,
    skippable: false,
    prompt: '',
    action: { x: 0, y: 0, visible: false },
    bossVisible: false,
    bossName: '',
    bossHealth: 1,
    bubble: hiddenBubble(),
    bossBubble: hiddenBubble("You're absolutely right."),
    dialogue: { speaker: '', text: '', shown: 0, visible: false, learned: false },
    scout: createScout(),
    deathLine: '',
    endStats: '',
    upgrades: [],
    musicOn: true,
    soundOn: true,
  }
}
