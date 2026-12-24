const STORAGE_KEY = 'daniels-souls:best-time'

function readBest(): number | null {
  try {
    const stored = Number(localStorage.getItem(STORAGE_KEY))
    return Number.isFinite(stored) && stored > 0 ? stored : null
  } catch {
    return null
  }
}

function writeBest(time: number): void {
  try {
    localStorage.setItem(STORAGE_KEY, String(time))
  } catch {
    return
  }
}

export function useBestTime() {
  const best = ref<number | null>(null)

  onMounted(() => {
    best.value = readBest()
  })

  function recordTime(time: number): boolean {
    if (best.value !== null && best.value <= time) return false
    best.value = time
    writeBest(time)
    return true
  }

  return { best, recordTime }
}
