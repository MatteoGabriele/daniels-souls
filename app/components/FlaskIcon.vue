<script setup lang="ts">
import { drawFlaskIcon } from '~/game/art/hotfix'

const canvas = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (canvas.value) {
    drawFlaskIcon(canvas.value)
  }
})
</script>

<template>
  <canvas ref="canvas" class="flask" aria-hidden="true" />
</template>

<style scoped>
.flask {
  image-rendering: pixelated;
}
</style>
