const DESKTOP_QUERY = '(hover: hover) and (pointer: fine)'

export function useDesktop() {
  const isDesktop = ref<boolean | null>(null)
  let query: MediaQueryList | null = null

  function update(): void {
    isDesktop.value = query?.matches ?? null
  }

  onMounted(() => {
    query = window.matchMedia(DESKTOP_QUERY)
    update()
    query.addEventListener('change', update)
  })

  onBeforeUnmount(() => query?.removeEventListener('change', update))

  return isDesktop
}
