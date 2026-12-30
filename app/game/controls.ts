import type { Move } from './art/moveScenes'

export interface MoveControl {
  move: Move
  label: string
  keys: string[]
  note?: string
  hint: string
}

export const MOVE_CONTROLS: MoveControl[] = [
  { move: 'walk', label: 'Walk', keys: ['A', 'D', '←', '→'], hint: 'Left and right' },
  { move: 'jump', label: 'Jump', keys: ['Space', 'W', '↑', 'Z'], hint: 'Any of these keys' },
  { move: 'drop', label: 'Drop down', keys: ['S', '↓'], hint: 'Falls through a thin platform' },
  {
    move: 'dash',
    label: 'Dash',
    keys: ['A', 'D', '←', '→'],
    note: 'tap twice',
    hint: 'Tap a walk key twice',
  },
  { move: 'punch', label: 'Punch', keys: ['J', 'X', 'Click'], hint: 'Three hits make a combo' },
  {
    move: 'stomp',
    label: 'Stomp',
    keys: [],
    note: 'land on a head',
    hint: 'Jump and land on an agent',
  },
  { move: 'nitro', label: 'Nitro', keys: ['F'], hint: 'Ready when the meter is full' },
  { move: 'heal', label: 'Heal', keys: ['Q'], hint: 'Drinks one hotfix' },
]

export const SYSTEM_CONTROLS = [
  { label: 'Interact', keys: ['E'] },
  { label: 'Next line', keys: ['Enter'] },
  { label: 'Pause', keys: ['P', 'Esc'] },
  { label: 'Sound', keys: ['M'] },
  { label: 'Controls', keys: ['H'] },
]
