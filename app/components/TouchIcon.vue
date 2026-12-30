<script setup lang="ts">
import { drawTouchIcon, TOUCH_ICON_SIZE, type TouchIconName } from '~/game/art/touchIcons'

const props = defineProps<{ name: TouchIconName }>()

const canvas = ref<HTMLCanvasElement | null>(null)

function draw(): void {
  if (canvas.value) {
    drawTouchIcon(canvas.value, props.name)
  }
}

onMounted(draw)
watch(() => props.name, draw)
</script>

<template>
  <canvas ref="canvas" :width="TOUCH_ICON_SIZE" :height="TOUCH_ICON_SIZE" aria-hidden="true" />
</template>

<style scoped>
canvas {
  display: block;
  width: 32px;
  height: 32px;
  image-rendering: pixelated;
}
</style>
