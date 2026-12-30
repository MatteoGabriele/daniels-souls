<script setup lang="ts">
import { drawLogo } from '~/game/art/logo'

const canvas = ref<HTMLCanvasElement | null>(null)

const EMBERS = Array.from({ length: 14 }, (_, i) => ({
  left: `${(i * 37) % 100}%`,
  delay: `${-((i * 0.53) % 3.2)}s`,
  duration: `${2.6 + ((i * 7) % 5) * 0.35}s`,
}))

onMounted(() => {
  if (canvas.value) {
    drawLogo(canvas.value, "DANIEL'S SOULS")
  }
})
</script>

<template>
  <div class="logo">
    <span
      v-for="(ember, i) in EMBERS"
      :key="i"
      class="ember"
      :style="{ left: ember.left, animationDelay: ember.delay, animationDuration: ember.duration }"
    />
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
  width: calc(84 * var(--unit));
  padding: calc(3 * var(--unit)) 0 calc(1 * var(--unit));
}

h1 {
  margin: 0;
  line-height: 0;
}

canvas {
  width: calc(80 * var(--unit));
  image-rendering: pixelated;
  filter: drop-shadow(0 0 calc(2.4 * var(--unit)) #ff5a1a40);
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
  width: calc(0.5 * var(--unit));
  height: calc(0.5 * var(--unit));
  min-width: 2px;
  min-height: 2px;
  background: #ffb04a;
  box-shadow: 0 0 calc(0.8 * var(--unit)) #ff6a1a;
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
    transform: translate(calc(2 * var(--unit)), calc(-14 * var(--unit)));
    opacity: 0;
  }
}
</style>
