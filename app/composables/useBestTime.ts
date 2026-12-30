import { readStored, writeStored } from '#engine/storage'

const STORAGE_KEY = 'daniels-souls:best-time'

function readBest(): number | null {
  const stored = readStored(STORAGE_KEY)

  if (typeof stored === 'number' && stored > 0) {
    return stored
  }

  return null
}

export function useBestTime() {
  const best = ref<number | null>(null)

  onMounted(() => {
    best.value = readBest()
  })

  function recordTime(time: number): boolean {
    if (best.value !== null && best.value <= time) {
      return false
    }

    best.value = time
    writeStored(STORAGE_KEY, String(time))

    return true
  }

  return { best, recordTime }
}
