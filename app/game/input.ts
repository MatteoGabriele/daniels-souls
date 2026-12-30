import { axis } from '#engine/input'

export type Action =
  | 'left'
  | 'right'
  | 'jump'
  | 'down'
  | 'punch'
  | 'nitro'
  | 'heal'
  | 'interact'
  | 'advance'

export const KEY_ACTIONS: Record<string, Action> = {
  ArrowLeft: 'left',
  KeyA: 'left',
  ArrowRight: 'right',
  KeyD: 'right',
  ArrowUp: 'jump',
  KeyW: 'jump',
  Space: 'jump',
  KeyZ: 'jump',
  ArrowDown: 'down',
  KeyS: 'down',
  KeyJ: 'punch',
  KeyX: 'punch',
  KeyF: 'nitro',
  KeyL: 'nitro',
  KeyQ: 'heal',
  KeyE: 'interact',
  Enter: 'advance',
  NumpadEnter: 'advance',
}

export type HeldActions = Set<Action>

export function horizontalInput(held: HeldActions): number {
  return axis(held, 'left', 'right')
}
