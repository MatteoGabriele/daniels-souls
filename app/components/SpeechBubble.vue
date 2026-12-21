<script setup lang="ts">
import type { Bubble } from '~/game/hud'

defineProps<{ bubble: Bubble; speaker?: string; loud?: boolean }>()
</script>

<template>
  <div v-if="bubble.visible" class="bubble" :class="{ loud }" :style="{ left: `${bubble.x}%`, top: `${bubble.y}%` }">
    <b v-if="speaker">{{ speaker }}</b>
    <p>{{ bubble.text }}</p>
  </div>
</template>

<style scoped>
.bubble {
  position: absolute;
  z-index: 1;
  transform: translate(-50%, -100%);
  width: max-content;
  max-width: 34cqw;
  padding: 0.3em 0.5em 0.4em;
  background: #f6eedc;
  color: #1a0f12;
  font: max(11px, 2.6cqw)/1.05 VT323, monospace;
  text-shadow: none;
  border: max(2px, 0.4cqw) solid #1a0f12;
  box-shadow: max(2px, 0.4cqw) max(2px, 0.4cqw) 0 #0009;
  pointer-events: none;
}

.bubble::after {
  content: '';
  position: absolute;
  top: 100%;
  left: 50%;
  width: 2.2cqw;
  height: 1.6cqw;
  background: #1a0f12;
  clip-path: polygon(0 0, 100% 0, 25% 100%);
}

b {
  display: block;
  color: #8a1a2a;
  font-weight: 400;
}

p {
  margin: 0;
}

.loud {
  background: #fff;
  font-size: max(12px, 3cqw);
  border-color: #1a2a5a;
}

.loud::after {
  background: #1a2a5a;
}
</style>
