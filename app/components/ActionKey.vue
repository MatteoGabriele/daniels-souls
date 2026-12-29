<script setup lang="ts">
import type { Marker } from '~/game/hud'
import { fitLabel, type Size } from '~/utils/fitLabel'

const props = defineProps<{ marker: Marker; on: boolean }>()

const touch = useTouch()
const label = ref<HTMLElement | null>(null)
const labelSize = ref<Size>({ width: 0, height: 0 })
const areaSize = ref<Size>({ width: 0, height: 0 })

const observer = import.meta.client ? new ResizeObserver(measure) : null

function measure(): void {
  const element = label.value
  const area = element?.offsetParent
  if (!element || !(area instanceof HTMLElement)) return
  labelSize.value = { width: element.offsetWidth, height: element.offsetHeight }
  areaSize.value = { width: area.clientWidth, height: area.clientHeight }
}

watch(label, (element) => {
  observer?.disconnect()
  if (!element) return
  observer?.observe(element)
  if (element.offsetParent) observer?.observe(element.offsetParent)
  measure()
})

onBeforeUnmount(() => observer?.disconnect())

const position = computed(() => {
  const area = areaSize.value
  const anchor = { left: (props.marker.x / 100) * area.width, top: (props.marker.y / 100) * area.height }
  const spot = fitLabel(anchor, labelSize.value, area)
  return { left: `${spot.left}px`, top: `${spot.top}px` }
})
</script>

<template>
  <Transition name="fade">
    <div v-if="on && marker.visible" ref="label" class="action" :style="position">
      <span v-if="touch"><PixelIcon name="hand" class="hand" /></span>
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
  gap: 0.45cqw;
  padding: 0.2em 0.5em;
  font: max(11px, 1.6cqw)/1 VT323, monospace;
  color: #f4ead6;
  background: #000b;
  animation: bob 1.2s ease-in-out infinite;
}

.hand {
  width: 18px;
  height: 18px;
  color: #ffe27a;
}

kbd {
  padding: 0 0.35cqw;
  font: inherit;
  line-height: 1.1;
  color: #ffe27a;
  border: max(1px, 0.18cqw) solid #ffe27a;
  border-radius: 0.3cqw;
  text-shadow: none;
}

@keyframes bob {
  50% {
    transform: translateY(-0.5cqw);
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
