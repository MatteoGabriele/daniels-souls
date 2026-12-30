const FRAME_TIME = 1000 / 20

export function useSceneClock(): Readonly<Ref<number | null>> {
  const time = ref<number | null>(null)
  let timer: ReturnType<typeof setInterval> | undefined

  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return
    }

    const start = performance.now()

    timer = setInterval(() => {
      time.value = (performance.now() - start) / 1000
    }, FRAME_TIME)
  })

  onBeforeUnmount(() => clearInterval(timer))

  return time
}
