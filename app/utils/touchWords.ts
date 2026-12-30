import { DROP_TIP } from '~/game/dropHint'
import { HEAL_TIP } from '~/game/healHint'
import type { Move } from '~/game/art/moveScenes'

const TIPS: Record<string, string> = {
  [DROP_TIP]: 'Tap ▼ to drop down.',
  [HEAL_TIP]: 'Hurt? Tap the flask to heal.',
}

const GUIDE_KEYS: Record<string, string> = { '→': '►', Space: '▲' }

export const TOUCH_MOVES: Record<Move, { keys: string[]; note?: string; hint?: string }> = {
  walk: { keys: ['◄', '►'] },
  jump: { keys: ['▲'], hint: 'Hold ◄ or ► to jump far' },
  drop: { keys: ['▼'] },
  dash: { keys: ['◄', '►'], note: 'tap twice', hint: 'Tap a walk button twice' },
  punch: { keys: ['Glove'] },
  stomp: { keys: [], note: 'land on a head' },
  nitro: { keys: ['Bolt'] },
  heal: { keys: ['Flask'] },
}

export const TOUCH_SYSTEM = [
  { label: 'Interact', keys: ['Yellow button'] },
  { label: 'Next line', keys: ['Tap'] },
]

export const touchTip = (text: string): string => TIPS[text] ?? text

export const touchGuideKeys = (keys: string[]): string[] =>
  keys.flatMap((key) => GUIDE_KEYS[key] ?? [])
