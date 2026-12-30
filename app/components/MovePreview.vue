<script setup lang="ts">
import { context2d } from '#engine/pixel'
import { drawMoveScene, SCENE_HEIGHT, SCENE_WIDTH, type Move } from '~/game/art/moveScenes'

const props = defineProps<{ move: Move }>()

const canvas = ref<HTMLCanvasElement | null>(null)
const time = useSceneClock()

function draw(): void {
  if (canvas.value) {
    drawMoveScene(context2d(canvas.value), props.move, time.value)
  }
}

onMounted(draw)
watch(time, draw)
</script>

<template>
  <canvas ref="canvas" :width="SCENE_WIDTH" :height="SCENE_HEIGHT" aria-hidden="true" />
</template>

<style scoped>
canvas {
  display: block;
  width: 100%;
  background: linear-gradient(#0a0508, #2a1218);
  image-rendering: pixelated;
}
</style>
