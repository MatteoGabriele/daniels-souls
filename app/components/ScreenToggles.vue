<script setup lang="ts">
const props = defineProps<{ musicOn: boolean; soundOn: boolean; target: HTMLElement | null }>()
const emit = defineEmits<{ music: []; sound: []; controls: [] }>()

const canFullscreen = ref(false)
const fullscreen = ref(false)

function syncFullscreen(): void {
  fullscreen.value = document.fullscreenElement !== null
}

onMounted(() => {
  canFullscreen.value = document.fullscreenEnabled
  document.addEventListener('fullscreenchange', syncFullscreen)
})

onBeforeUnmount(() => document.removeEventListener('fullscreenchange', syncFullscreen))

function toggleFullscreen(): void {
  if (document.fullscreenElement) void document.exitFullscreen()
  else void props.target?.requestFullscreen()
}
</script>

<template>
  <div class="toggles">
    <button type="button" aria-label="Controls" title="Controls (H)" @pointerdown.prevent @click="emit('controls')">
      <svg viewBox="0 0 8 8" aria-hidden="true"><path d="M2 0h4v1H2zM1 1h1v1H1zM6 1h1v1H6zM0 2h1v4H0zM7 2h1v4H7zM1 6h1v1H1zM6 6h1v1H6zM2 7h4v1H2zM3 2h2v1H3zM3 4h2v2H3z" /></svg>
    </button>
    <button type="button" :class="{ off: !musicOn }" :aria-pressed="musicOn" aria-label="Music" title="Music" @pointerdown.prevent @click="emit('music')">
      <svg viewBox="0 0 8 8" aria-hidden="true"><path d="M2 0h6v1H2zM2 1h1v5H2zM7 1h1v5H7zM0 5h3v2H0zM5 5h3v2H5z" /></svg>
    </button>
    <button type="button" :class="{ off: !soundOn }" :aria-pressed="soundOn" aria-label="Sound" title="Sound (M)" @pointerdown.prevent @click="emit('sound')">
      <svg viewBox="0 0 8 8" aria-hidden="true"><path d="M0 3h2l2-2h1v6H4L2 5H0zM6 2h1v1H6zM7 3h1v2H7zM6 5h1v1H6z" /></svg>
    </button>
    <button v-if="canFullscreen" type="button" :aria-pressed="fullscreen" aria-label="Full screen" title="Full screen" @pointerdown.prevent @click="toggleFullscreen">
      <svg viewBox="0 0 8 8" aria-hidden="true"><path d="M0 0h3v1H1v2H0zM5 0h3v3H7V1H5zM0 5h1v2h2v1H0zM7 5h1v3H5V7h2z" /></svg>
    </button>
  </div>
</template>

<style scoped>
.toggles {
  position: absolute;
  right: 1.6cqw;
  bottom: 1.4cqw;
  z-index: 3;
  display: flex;
  gap: 0.6cqw;
  opacity: 0.55;
  transition: opacity 0.2s;
}

.toggles:hover,
.toggles:focus-within {
  opacity: 1;
}

button {
  position: relative;
  display: grid;
  place-items: center;
  width: max(26px, 3.2cqw);
  height: max(26px, 3.2cqw);
  padding: 0;
  border: max(1px, 0.2cqw) solid #c9b48a66;
  border-radius: 4px;
  background: #000a;
  color: var(--ink);
  cursor: pointer;
}

svg {
  width: 56%;
  height: 56%;
  fill: currentColor;
  shape-rendering: crispEdges;
}

button.off {
  color: #6a5a4a;
}

button.off::after {
  content: '';
  position: absolute;
  left: 18%;
  right: 18%;
  top: 50%;
  height: max(2px, 0.25cqw);
  background: #c0263a;
  rotate: -45deg;
}

button:focus-visible {
  outline: 2px solid var(--gold);
}
</style>
