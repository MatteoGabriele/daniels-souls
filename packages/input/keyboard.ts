export interface KeyboardOptions<Action> {
  /** The action of each `KeyboardEvent.code`. */
  keys: Readonly<Record<string, Action>>
  press: (action: Action) => void
  release: (action: Action) => void
}

/** Sends key events as actions. Returns a function that stops the listening. */
export function listenToKeys<Action>(
  target: EventTarget,
  { keys, press, release }: KeyboardOptions<Action>,
): () => void {
  const listening = new AbortController()

  const send = (event: Event, handle: (action: Action) => void): void => {
    if (!(event instanceof KeyboardEvent) || event.metaKey || event.ctrlKey || event.altKey) {
      return
    }

    const action = keys[event.code]

    if (action === undefined) {
      return
    }

    event.preventDefault()

    if (!event.repeat) {
      handle(action)
    }
  }

  target.addEventListener('keydown', (event) => send(event, press), { signal: listening.signal })
  target.addEventListener('keyup', (event) => send(event, release), { signal: listening.signal })

  function stopListening(): void {
    listening.abort()
  }

  return stopListening
}
