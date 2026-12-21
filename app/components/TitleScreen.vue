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
    <p class="subtitle">Chapter One: Club Tropicana</p>
    <p class="prompt">
      <span class="keys">Press Enter</span>
      <span class="touch">Tap to start</span>
    </p>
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
  font: max(14px, 2.4cqw) VT323, monospace;
  font-style: normal;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #e9d7b7;
  animation: breathe 2.4s ease-in-out infinite;
}

.touch {
  display: none;
}

@media (pointer: coarse) {
  .keys {
    display: none;
  }

  .touch {
    display: inline;
  }
}

@keyframes breathe {
  50% {
    opacity: 0.25;
  }
}
</style>
