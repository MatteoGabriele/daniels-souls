export type StoredRecord = Record<string, unknown>

export function isRecord(value: unknown): value is StoredRecord {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isLike(value: unknown, example: unknown): boolean {
  if (Array.isArray(example)) {
    return Array.isArray(value)
  }

  if (isRecord(example)) {
    if (!isRecord(value)) {
      return false
    }

    return Object.entries(example).every(([key, part]) => isLike(value[key], part))
  }

  return typeof value === typeof example
}

/**
 * Fills the defaults with the stored fields that have the correct shape.
 * An example gives the shape of a field when its default is null.
 */
export function restore<T extends object>(
  stored: StoredRecord,
  defaults: T,
  examples: StoredRecord = {},
): T {
  const known = Object.entries(defaults).filter(([key, fallback]) =>
    isLike(stored[key], examples[key] ?? fallback),
  )

  return { ...defaults, ...Object.fromEntries(known.map(([key]) => [key, stored[key]])) }
}
