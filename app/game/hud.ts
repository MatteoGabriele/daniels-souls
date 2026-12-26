import { MAX_HOTFIXES } from './constants'
import type { BossId } from './entities'
import type { UpgradeId } from './state'

export const BOSSES: Record<BossId, { name: string; line: string }> = {
  sun: { name: 'The Hallucinated Sun', line: 'I am absolutely right — Daniel' },
  crab: { name: 'The Rustacean', line: 'Who tapped the glass?' },
}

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

export interface KeyMarker extends Marker {
  keys: string[]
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
  hasDuck: boolean
  duckReady: boolean
  toast: string
  toastVisible: boolean
  cinematic: boolean
  skippable: boolean
  prompt: string
  action: Marker
  guide: KeyMarker
  bossVisible: boolean
  bossName: string
  bossHealth: number
  bubble: Bubble
  bossBubble: Bubble
  chatterBubble: Bubble
  dialogue: Dialogue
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
    hasDuck: false,
    duckReady: false,
    toast: '',
    toastVisible: false,
    cinematic: false,
    skippable: false,
    prompt: '',
    action: { x: 0, y: 0, visible: false },
    guide: { x: 0, y: 0, visible: false, keys: [] },
    bossVisible: false,
    bossName: '',
    bossHealth: 1,
    bubble: hiddenBubble(),
    bossBubble: hiddenBubble(BOSSES.sun.line),
    chatterBubble: hiddenBubble(),
    dialogue: { speaker: '', text: '', shown: 0, visible: false, learned: false },
    deathLine: '',
    endStats: '',
    upgrades: [],
    musicOn: true,
    soundOn: true,
  }
}
