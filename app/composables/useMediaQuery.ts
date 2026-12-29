export function useMediaQuery(text: string): Readonly<Ref<boolean | null>> {
  const matches = ref<boolean | null>(null)
  let query: MediaQueryList | null = null

  function update(): void {
    matches.value = query?.matches ?? null
  }

  onMounted(() => {
    query = window.matchMedia(text)
    update()
    query.addEventListener('change', update)
  })

  onBeforeUnmount(() => query?.removeEventListener('change', update))

  return matches
}
