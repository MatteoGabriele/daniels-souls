<script setup lang="ts">
import { drawTitleScene } from '~/game/art/titleScene'

defineProps<{ best: number | null; canContinue: boolean; nextCycle: number | null }>()
defineEmits<{ start: []; resume: []; next: []; speedrun: []; controls: [] }>()

const menu = ref<{ handleKey: (event: KeyboardEvent) => boolean } | null>(null)

defineExpose({ handleKey: (event: KeyboardEvent) => menu.value?.handleKey(event) ?? false })

const scene = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (scene.value) {
    drawTitleScene(scene.value)
  }
})
</script>

<template>
  <ScreenOverlay class="title">
    <canvas ref="scene" class="scene" aria-hidden="true" />
    <GameLogo />
    <p class="subtitle">Adventures in the Open Source</p>
    <TitleMenu
      ref="menu"
      class="menu"
      :best="best"
      :can-continue="canContinue"
      :next-cycle="nextCycle"
      @start="$emit('start')"
      @resume="$emit('resume')"
      @next="$emit('next')"
      @speedrun="$emit('speedrun')"
      @controls="$emit('controls')"
    />
    <a class="credit" href="https://github.com/MatteoGabriele" target="_blank" rel="noopener"
      >made with
      <svg class="heart" viewBox="0 0 7 6" aria-label="love" role="img">
        <path d="M1 0h2v1h1V0h2v1h1v2H6v1H5v1H4v1H3V5H2V4H1V3H0V1h1z" />
      </svg>
      by <span class="name">MatteoGabriele</span></a
    >
  </ScreenOverlay>
</template>

<style scoped>
.title {
  gap: calc(3 * var(--unit));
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
  font:
    600 max(12px, calc(2 * var(--unit))) Cinzel,
    serif;
  font-style: normal;
  letter-spacing: 0.4em;
  text-transform: uppercase;
  color: #c9b48f;
}

.title .menu {
  margin-top: calc(2 * var(--unit));
}

.credit {
  position: absolute;
  left: calc(calc(4 * var(--unit)) + var(--safe-left, 0px));
  bottom: calc(1.4 * var(--unit));
  display: flex;
  align-items: center;
  gap: 0.5em;
  font:
    max(10px, calc(1.3 * var(--unit))) VT323,
    monospace;
  letter-spacing: 0.1em;
  color: #c9b48f;
  opacity: 0.55;
  text-decoration: none;
  transition: opacity 0.2s;
}

.heart {
  width: 1em;
  height: 0.86em;
  fill: #d8322f;
  shape-rendering: crispEdges;
}

.name {
  text-decoration: underline;
  text-underline-offset: 0.2em;
}

.credit:hover,
.credit:focus-visible {
  opacity: 1;
}
</style>
