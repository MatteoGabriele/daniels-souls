export interface StateSlot<World extends object, State> {
  /** Returns the state that belongs to the world. The first call creates it. */
  of: (world: World) => State
  set: (world: World, state: State) => void
  /** Replaces the state with a new one. */
  reset: (world: World) => void
}

/** Gives a feature its own state in each world, so that the world type does not list it. */
export function defineState<World extends object, State>(
  create: (world: World) => State,
): StateSlot<World, State> {
  const states = new WeakMap<World, { value: State }>()

  const set = (world: World, value: State): void => {
    states.set(world, { value })
  }

  function stateOf(world: World): State {
    const known = states.get(world)

    if (known) {
      return known.value
    }

    const value = create(world)

    set(world, value)

    return value
  }

  function reset(world: World): void {
    set(world, create(world))
  }

  return {
    of: stateOf,
    set,
    reset,
  }
}
