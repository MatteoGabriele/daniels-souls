<script setup lang="ts">
const props = defineProps<{ musicOn: boolean; soundOn: boolean; target: HTMLElement | null }>()
const emit = defineEmits<{ music: []; sound: [] }>()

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
    <button type="button" :class="{ off: !musicOn }" :aria-pressed="musicOn" @pointerdown.prevent @click="emit('music')">Music</button>
    <button type="button" :class="{ off: !soundOn }" :aria-pressed="soundOn" @pointerdown.prevent @click="emit('sound')">Sound</button>
    <button v-if="canFullscreen" type="button" :aria-pressed="fullscreen" @pointerdown.prevent @click="toggleFullscreen">
      Full screen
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
  gap: 0.8cqw;
  opacity: 0.55;
  transition: opacity 0.2s;
}

.toggles:hover,
.toggles:focus-within {
  opacity: 1;
}

button {
  font: max(12px, 1.8cqw)/1 VT323, monospace;
  padding: 0.25em 0.6em;
  border: max(1px, 0.2cqw) solid #c9b48a88;
  background: #000a;
  color: var(--ink);
  cursor: pointer;
}

button.off {
  color: #8a7a66;
  text-decoration: line-through;
}

button:focus-visible {
  outline: 2px solid var(--gold);
}
</style>
