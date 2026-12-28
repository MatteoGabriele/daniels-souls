<script setup lang="ts">
import { drawScannerIcon } from '~/game/art/scannerIcon'

defineProps<{ on: boolean }>()

const canvas = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (canvas.value) drawScannerIcon(canvas.value)
})
</script>

<template>
  <div class="item" :class="{ on }">
    <canvas ref="canvas" role="img" aria-label="Scanner" :aria-hidden="!on" />
    <p :aria-hidden="!on"><kbd>E</kbd> Accept</p>
  </div>
</template>

<style scoped>
.item {
  position: absolute;
  left: 50%;
  bottom: 10cqw;
  width: 42cqw;
  height: 19cqw;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.9cqw;
  color: #f4ead6;
  opacity: 0;
  transform: translate(-50%, 0.6cqw);
}

.item::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(closest-side, #060508b8 30%, #06050800 88%),
    repeating-linear-gradient(90deg, #06050899 0 1px, #0000 0 4px),
    repeating-linear-gradient(#06050899 0 1px, #0000 0 4px);
  mask: radial-gradient(closest-side, #000 60%, #0000);
}

.item.on {
  opacity: 1;
  transform: translate(-50%, 0);
  transition:
    opacity 0.5s,
    transform 0.5s;
}

canvas {
  width: 6.25cqw;
  image-rendering: pixelated;
}

p {
  display: flex;
  align-items: center;
  gap: 0.6cqw;
  margin: 0;
  font: max(11px, 1.6cqw)/1 VT323, monospace;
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
</style>
