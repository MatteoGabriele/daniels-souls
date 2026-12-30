/** Returns -1, 0 or 1 from two opposite actions. */
export function axis<Action>(
  held: ReadonlySet<Action>,
  negative: Action,
  positive: Action,
): number {
  const forward = held.has(positive) ? 1 : 0
  const backward = held.has(negative) ? 1 : 0

  return forward - backward
}

/** Returns a test that is true when the same action comes twice in the given time, in seconds. */
export function createDoubleTap<Action>(maxGap = 0.25): (action: Action, time: number) => boolean {
  let last: Action | null = null
  let lastTime = -Infinity

  function isDoubleTap(action: Action, time: number): boolean {
    const isDouble = action === last && time - lastTime < maxGap

    last = isDouble ? null : action
    lastTime = time

    return isDouble
  }

  return isDoubleTap
}
