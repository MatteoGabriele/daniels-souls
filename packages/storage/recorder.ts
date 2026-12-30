import { writeStored } from './localStore.ts'

export interface Recorder<T> {
  /** Sets the value to compare with, and does not write it. */
  restart: (value: T) => void
  /** Writes the value when it is different from the last one. */
  record: (value: T) => void
}

export function createRecorder<T>(key: string): Recorder<T> {
  let last = ''

  function restart(value: T): void {
    last = JSON.stringify(value)
  }

  function record(value: T): void {
    const text = JSON.stringify(value)

    if (text === last) {
      return
    }

    last = text
    writeStored(key, text)
  }

  return {
    restart,
    record,
  }
}
