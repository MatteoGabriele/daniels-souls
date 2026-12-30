import { clamp } from '#engine/math'
import { sounds } from '~/game/audio/sounds'

const START_DELAY = 500
const CHAR_DELAY = 38
const STOP_DELAY = 420
const PARAGRAPH_DELAY = 700

export interface TypedParagraph {
  typed: string
  next: string
  rest: string
}

export function useTypewriter(paragraphs: string[]) {
  const total = paragraphs.reduce((sum, text) => sum + text.length, 0)
  const shown = ref(0)
  const done = computed(() => shown.value >= total)
  let timer = 0

  const parts = computed<TypedParagraph[]>(() => {
    let offset = 0

    const visibleParts = paragraphs.map((text) => {
      const count = clamp(shown.value - offset, 0, text.length)
      const active = !done.value && shown.value >= offset && shown.value < offset + text.length

      offset += text.length

      const next = active ? text.slice(count, count + 1) : ''

      return { typed: text.slice(0, count), next, rest: text.slice(count + next.length) }
    })

    return visibleParts
  })

  function delayAfter(index: number): number {
    let offset = 0

    for (const text of paragraphs) {
      offset += text.length

      if (index === offset) {
        return PARAGRAPH_DELAY
      }
    }

    return paragraphs.join('')[index - 1] === '.' ? STOP_DELAY : CHAR_DELAY
  }

  function step(): void {
    shown.value++

    if (shown.value % 2) {
      sounds.typeKey()
    }

    if (!done.value) {
      timer = window.setTimeout(step, delayAfter(shown.value))
    }
  }

  function finish(): void {
    window.clearTimeout(timer)
    shown.value = total
  }

  onMounted(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      finish()
    } else {
      timer = window.setTimeout(step, START_DELAY)
    }
  })

  onBeforeUnmount(() => window.clearTimeout(timer))

  return { parts, done, finish }
}
