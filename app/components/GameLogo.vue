<script setup lang="ts">
import { drawLogo } from '~/game/art/logo'

const canvas = ref<HTMLCanvasElement | null>(null)
const EMBERS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${-((i * 0.53) % 3.2)}s`,
  duration: `${2.6 + ((i * 7) % 5) * 0.35}s`,
}))

onMounted(() => {
  if (canvas.value) drawLogo(canvas.value, "DANIEL'S SOULS")
})
</script>

<template>
  <div class="logo">
    <span v-for="(ember, i) in EMBERS" :key="i" class="ember" :style="{ left: ember.left, animationDelay: ember.delay, animationDuration: ember.duration }" />
    <h1>
      <canvas ref="canvas" aria-hidden="true" />
      <span class="label">Daniel's Souls</span>
    </h1>
  </div>
</template>

<style scoped>
.logo {
  position: relative;
  display: grid;
  place-items: center;
  width: 84cqw;
  padding: 3cqw 0 1cqw;
}

h1 {
  margin: 0;
  line-height: 0;
}

canvas {
  width: 80cqw;
  image-rendering: pixelated;
  filter: drop-shadow(0 0 2.4cqw #ff5a1a40);
}

.label {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip-path: inset(50%);
}

.ember {
  position: absolute;
  bottom: 10%;
  width: 0.5cqw;
  height: 0.5cqw;
  min-width: 2px;
  min-height: 2px;
  background: #ffb04a;
  box-shadow: 0 0 0.8cqw #ff6a1a;
  opacity: 0;
  animation: rise linear infinite;
}

@keyframes rise {
  10% {
    opacity: 1;
  }
  70% {
    background: #c8361a;
    opacity: 0.7;
  }
  100% {
    transform: translate(2cqw, -14cqw);
    opacity: 0;
  }
}
</style>
