import type { Action } from '~/game/input'

interface Finger {
  action: Action
  slides: boolean
}

interface Handlers {
  press: (action: Action) => void
  release: (action: Action) => void
}

const ACTIONS: ReadonlySet<string> = new Set<Action>([
  'left',
  'right',
  'down',
  'jump',
  'punch',
  'nitro',
  'heal',
  'interact',
])

const isAction = (value: string | undefined): value is Action =>
  value !== undefined && ACTIONS.has(value)

function buttonAt(event: PointerEvent): HTMLElement | null {
  return (
    document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest<HTMLElement>('[data-action]') ?? null
  )
}

export function useTouchActions({ press, release }: Handlers) {
  const fingers = reactive(new Map<number, Finger>())

  const held = computed(() => {
    const pressedFingers = [...fingers.values()]
    const actions = pressedFingers.map((finger) => finger.action)

    return new Set(actions)
  })

  function lift(id: number): void {
    const finger = fingers.get(id)

    if (!finger) {
      return
    }

    fingers.delete(id)

    if (!held.value.has(finger.action)) {
      release(finger.action)
    }
  }

  function put(id: number, finger: Finger): void {
    lift(id)
    fingers.set(id, finger)
    press(finger.action)
  }

  function onDown(event: PointerEvent): void {
    const button = buttonAt(event)
    const action = button?.dataset.action

    if (!button || !isAction(action)) {
      return
    }

    event.preventDefault()

    if (event.currentTarget instanceof Element) {
      event.currentTarget.setPointerCapture(event.pointerId)
    }

    put(event.pointerId, { action, slides: 'slide' in button.dataset })
  }

  function onMove(event: PointerEvent): void {
    const finger = fingers.get(event.pointerId)

    if (!finger?.slides) {
      return
    }

    const button = buttonAt(event)
    const action = button?.dataset.action

    if (!button || !('slide' in button.dataset) || !isAction(action) || action === finger.action) {
      return
    }

    put(event.pointerId, { action, slides: true })
  }

  const onUp = (event: PointerEvent): void => lift(event.pointerId)

  onBeforeUnmount(() => {
    const fingerIds = [...fingers.keys()]

    fingerIds.forEach(lift)
  })

  return { held, onDown, onMove, onUp }
}
