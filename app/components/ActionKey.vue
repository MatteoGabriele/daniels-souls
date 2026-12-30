<script setup lang="ts">
import type { ActionMarker } from '~/game/hud'
import { fitLabel, type Size } from '~/utils/fitLabel'

const props = defineProps<{ marker: ActionMarker; on: boolean }>()

const touch = useTouch()
const label = ref<HTMLElement | null>(null)
const labelSize = ref<Size>({ width: 0, height: 0 })
const areaSize = ref<Size>({ width: 0, height: 0 })

const observer = import.meta.client ? new ResizeObserver(measure) : null

function measure(): void {
  const element = label.value
  const area = element?.offsetParent

  if (!element || !(area instanceof HTMLElement)) {
    return
  }

  labelSize.value = { width: element.offsetWidth, height: element.offsetHeight }
  areaSize.value = { width: area.clientWidth, height: area.clientHeight }
}

watch(label, (element) => {
  observer?.disconnect()

  if (!element) {
    return
  }

  observer?.observe(element)

  if (element.offsetParent) {
    observer?.observe(element.offsetParent)
  }

  measure()
})

onBeforeUnmount(() => observer?.disconnect())

const position = computed(() => {
  const area = areaSize.value

  const anchor = {
    left: (props.marker.x / 100) * area.width,
    top: (props.marker.y / 100) * area.height,
  }

  const spot = fitLabel(anchor, labelSize.value, area)

  return { left: `${spot.left}px`, top: `${spot.top}px` }
})
</script>

<template>
  <Transition name="fade">
    <div v-if="on && marker.visible" ref="label" class="action" :style="position">
      <span v-if="touch"><TouchIcon :name="marker.deed" /></span>
      <span v-else>Press <kbd>E</kbd></span>
    </div>
  </Transition>
</template>

<style scoped>
.action {
  position: absolute;
  width: max-content;
  pointer-events: none;
}

span {
  display: flex;
  align-items: center;
  gap: calc(0.45 * var(--unit));
  padding: 0.2em 0.5em;
  font:
    max(11px, calc(1.6 * var(--unit)))/1 VT323,
    monospace;
  color: #f4ead6;
  background: #000b;
  animation: bob 1.2s ease-in-out infinite;
}

kbd {
  padding: 0 calc(0.35 * var(--unit));
  font: inherit;
  line-height: 1.1;
  color: #ffe27a;
  border: max(1px, calc(0.18 * var(--unit))) solid #ffe27a;
  border-radius: calc(0.3 * var(--unit));
  text-shadow: none;
}

@keyframes bob {
  50% {
    transform: translateY(calc(-0.5 * var(--unit)));
  }
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@media (prefers-reduced-motion: reduce) {
  span {
    animation: none;
  }
}
</style>
