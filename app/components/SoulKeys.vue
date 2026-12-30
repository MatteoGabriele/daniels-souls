<script setup lang="ts">
import type { KeyMarker } from '~/game/hud'

const props = defineProps<{ marker: KeyMarker; on: boolean }>()

const touch = useTouch()
const keys = computed(() => (touch.value ? touchGuideKeys(props.marker.keys) : props.marker.keys))
</script>

<template>
  <Transition name="fade">
    <div
      v-if="on && marker.visible"
      class="keys"
      :style="{ left: `${marker.x}%`, top: `${marker.y}%` }"
    >
      <span>
        <kbd v-for="key in keys" :key="key">{{ key }}</kbd>
      </span>
    </div>
  </Transition>
</template>

<style scoped>
.keys {
  position: absolute;
  transform: translate(-50%, -100%);
}

span {
  display: flex;
  gap: calc(0.6 * var(--unit));
  animation: bob 1.2s ease-in-out infinite;
}

kbd {
  padding: 0.1em 0.45em;
  font:
    max(11px, calc(2.4 * var(--unit)))/1 VT323,
    monospace;
  color: #d8f6ff;
  text-shadow: none;
  background: #06122e;
  border: max(1px, calc(0.25 * var(--unit))) solid #7cd0ff;
  border-radius: calc(0.4 * var(--unit));
  box-shadow: 0 max(2px, calc(0.4 * var(--unit))) 0 #2448c8;
}

@keyframes bob {
  50% {
    transform: translateY(calc(-0.6 * var(--unit)));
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
