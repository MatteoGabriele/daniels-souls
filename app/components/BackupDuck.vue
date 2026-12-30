<script setup lang="ts">
import { drawRelicIcon } from '~/game/art/relics'

const canvas = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (canvas.value) {
    drawRelicIcon(canvas.value, 'backupDuck')
  }
})
</script>

<template>
  <canvas ref="canvas" class="duck" role="img" aria-label="Second chance ready" />
</template>

<style scoped>
.duck {
  height: 0.5em;
  margin-left: 0.2em;
  vertical-align: 0.05em;
  image-rendering: pixelated;
  filter: drop-shadow(0 0 calc(0.6 * var(--unit)) #ffd84a88);
}
</style>
