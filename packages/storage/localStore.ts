/** Reads a JSON value. Returns null when there is no value, or when the browser blocks the storage. */
export function readStored(key: string): unknown {
  try {
    const text = localStorage.getItem(key)

    return text === null ? null : JSON.parse(text)
  } catch {
    return null
  }
}

/** Writes a text. Does nothing when the storage is full or when the browser blocks it. */
export function writeStored(key: string, text: string): void {
  try {
    localStorage.setItem(key, text)
  } catch {
    return
  }
}
