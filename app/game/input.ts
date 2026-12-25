export type Action = 'left' | 'right' | 'jump' | 'down' | 'punch' | 'nitro' | 'heal' | 'interact' | 'advance'

export const KEY_ACTIONS: Record<string, Action> = {
  ArrowLeft: 'left', KeyA: 'left',
  ArrowRight: 'right', KeyD: 'right',
  ArrowUp: 'jump', KeyW: 'jump', Space: 'jump', KeyZ: 'jump',
  ArrowDown: 'down', KeyS: 'down',
  KeyJ: 'punch', KeyX: 'punch',
  KeyF: 'nitro', KeyL: 'nitro',
  KeyQ: 'heal',
  KeyE: 'interact',
  Enter: 'advance', NumpadEnter: 'advance',
}

export type HeldActions = Set<Action>

export function horizontalInput(held: HeldActions): number {
  return (held.has('right') ? 1 : 0) - (held.has('left') ? 1 : 0)
}

const DOUBLE_TAP_TIME = 0.25

export function createDoubleTap(): (action: Action, time: number) => boolean {
  let last: Action | null = null
  let lastTime = -Infinity
  return (action, time) => {
    const double = action === last && time - lastTime < DOUBLE_TAP_TIME
    last = double ? null : action
    lastTime = time
    return double
  }
}
