<script setup lang="ts">
import { drawTitleScene } from '~/game/art/titleScene'

defineEmits<{ start: [] }>()

const scene = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (scene.value) drawTitleScene(scene.value)
})
</script>

<template>
  <ScreenOverlay class="title" @click="$emit('start')">
    <canvas ref="scene" class="scene" aria-hidden="true" />
    <GameLogo />
    <p class="subtitle">Adventures in the Open Source</p>
    <PressPrompt class="prompt" />
  </ScreenOverlay>
</template>

<style scoped>
.title {
  gap: 3cqw;
  cursor: pointer;
  background: #000;
}

.scene {
  position: absolute;
  inset: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  image-rendering: pixelated;
  filter: brightness(0.5) saturate(0.7);
}

.title::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: -1;
  background:
    radial-gradient(ellipse 52% 44% at 50% 46%, #000f 0%, #000e 45%, #0000 100%),
    radial-gradient(ellipse 90% 80% at 50% 50%, #0000 50%, #000c 100%);
}

.title .subtitle {
  font: 600 max(12px, 2cqw) Cinzel, serif;
  font-style: normal;
  letter-spacing: 0.4em;
  text-transform: uppercase;
  color: #c9b48f;
}

.title .prompt {
  margin-top: 4cqw;
}
</style>
