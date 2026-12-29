<script setup lang="ts">
import type { KeyMarker } from '~/game/hud'

const props = defineProps<{ marker: KeyMarker; on: boolean }>()

const touch = useTouch()
const keys = computed(() => (touch.value ? touchGuideKeys(props.marker.keys) : props.marker.keys))
</script>

<template>
  <Transition name="fade">
    <div v-if="on && marker.visible" class="keys" :style="{ left: `${marker.x}%`, top: `${marker.y}%` }">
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
  gap: 0.6cqw;
  animation: bob 1.2s ease-in-out infinite;
}

kbd {
  padding: 0.1em 0.45em;
  font: max(11px, 2.4cqw)/1 VT323, monospace;
  color: #d8f6ff;
  text-shadow: none;
  background: #06122e;
  border: max(1px, 0.25cqw) solid #7cd0ff;
  border-radius: 0.4cqw;
  box-shadow: 0 max(2px, 0.4cqw) 0 #2448c8;
}

@keyframes bob {
  50% {
    transform: translateY(-0.6cqw);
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
