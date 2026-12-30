import { type Palette, recolor, scaleColor, type SpriteRows } from '#engine/pixel'
import type { SuitModel } from '../agentModels'

export type FightStyle = 'jab' | 'flurry' | 'hammer'

export interface ModelLook {
  body: SpriteRows
  calm: Palette
  angry: Palette
  outline: Palette
  flash: Palette
  sleeve: string
  style: FightStyle
}

const BODY: SpriteRows = [
  '....hhhh..',
  '...hhhhhh.',
  '...hhssss.',
  '...eskkgk.',
  '...dsssss.',
  '....dds...',
  '..DjwtwjD.',
  '..DjwtwjD.',
  '..DjjtjjD.',
  '..DjjjljD.',
  '..DjjjjjD.',
  '..DjjjljD.',
  '..DjjjjjD.',
  '..Dppppp..',
]

const BROAD_BODY: SpriteRows = [...BODY.slice(0, 6), '.DjjwtwjjD', '.DjjwtwjjD', ...BODY.slice(8)]

const SHARED = {
  h: '#24202a',
  s: '#d8a888',
  k: '#0a0a0e',
  e: '#c8d4dc',
  w: '#e6edf5',
  p: '#16181e',
  d: '#b4846a',
}

const RED_LENS = { k: '#ff3030', g: '#ffd0d0' }

function modelLook(body: SpriteRows, colors: Palette, style: FightStyle): ModelLook {
  const calm = { ...SHARED, D: scaleColor(colors.j ?? '#2a2e38', 0.76), ...colors }

  return {
    body,
    calm,
    angry: { ...calm, ...RED_LENS },
    outline: recolor(calm, '#140c10'),
    flash: recolor(calm, '#ffffff'),
    sleeve: colors.l ?? '#454b58',
    style,
  }
}

export const MODEL_LOOKS: Record<SuitModel, ModelLook> = {
  autocompleter: modelLook(BODY, { j: '#2a2e38', l: '#5a6070', t: '#1e6a42', g: '#7fffa8' }, 'jab'),
  spammer: modelLook(BODY, { j: '#2a2e38', l: '#5a6070', t: '#b03070', g: '#ffb0d8' }, 'flurry'),
  refactorer: modelLook(
    BROAD_BODY,
    { j: '#3a3e48', l: '#6a7080', t: '#d06a20', g: '#ffd0a0' },
    'hammer',
  ),
}
