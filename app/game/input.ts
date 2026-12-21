export type Action = 'left' | 'right' | 'jump' | 'punch' | 'dash' | 'faith' | 'heal' | 'interact'

export const KEY_ACTIONS: Record<string, Action> = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'jump',
  KeyJ: 'punch', KeyX: 'punch',
  KeyK: 'dash', ShiftLeft: 'dash', ShiftRight: 'dash', KeyC: 'dash',
  KeyF: 'faith', KeyL: 'faith',
  KeyQ: 'heal',
  KeyE: 'interact',
}

export type HeldActions = Set<Action>

export function horizontalInput(held: HeldActions): number {
  return (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0)
}
