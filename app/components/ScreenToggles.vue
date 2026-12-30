<script setup lang="ts">
const props = defineProps<{
  canPause: boolean
  paused: boolean
  musicOn: boolean
  soundOn: boolean
  target: HTMLElement | null
  compact: boolean
}>()

const touch = useTouch()
const emit = defineEmits<{ pause: []; music: []; sound: []; controls: [] }>()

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
  if (document.fullscreenElement) {
    void document.exitFullscreen()
  } else {
    void props.target?.requestFullscreen()
  }
}
</script>

<template>
  <div class="toggles" :class="{ touch, compact }">
    <button
      v-if="canPause"
      type="button"
      :aria-label="paused ? 'Resume' : 'Pause'"
      :title="paused ? 'Resume (P)' : 'Pause (P)'"
      @pointerdown.prevent
      @click="emit('pause')"
    >
      <svg viewBox="0 0 8 8" aria-hidden="true">
        <path
          :d="paused ? 'M2 0h1v8H2zM3 1h1v6H3zM4 2h1v4H4zM5 3h1v2H5z' : 'M1 1h2v6H1zM5 1h2v6H5z'"
        />
      </svg>
    </button>
    <button
      type="button"
      aria-label="Controls"
      title="Controls (H)"
      @pointerdown.prevent
      @click="emit('controls')"
    >
      <svg viewBox="0 0 8 8" aria-hidden="true">
        <path
          d="M2 0h4v1H2zM1 1h1v1H1zM6 1h1v1H6zM0 2h1v4H0zM7 2h1v4H7zM1 6h1v1H1zM6 6h1v1H6zM2 7h4v1H2zM3 2h2v1H3zM3 4h2v2H3z"
        />
      </svg>
    </button>
    <button
      type="button"
      :class="{ off: !musicOn }"
      :aria-pressed="musicOn"
      aria-label="Music"
      title="Music"
      @pointerdown.prevent
      @click="emit('music')"
    >
      <svg viewBox="0 0 8 8" aria-hidden="true">
        <path d="M2 0h6v1H2zM2 1h1v5H2zM7 1h1v5H7zM0 5h3v2H0zM5 5h3v2H5z" />
      </svg>
    </button>
    <button
      type="button"
      :class="{ off: !soundOn }"
      :aria-pressed="soundOn"
      aria-label="Sound"
      title="Sound (M)"
      @pointerdown.prevent
      @click="emit('sound')"
    >
      <svg viewBox="0 0 8 8" aria-hidden="true">
        <path d="M0 3h2l2-2h1v6H4L2 5H0zM6 2h1v1H6zM7 3h1v2H7zM6 5h1v1H6z" />
      </svg>
    </button>
    <button
      v-if="canFullscreen"
      type="button"
      class="fullscreen"
      :aria-pressed="fullscreen"
      aria-label="Full screen"
      title="Full screen"
      @pointerdown.prevent
      @click="toggleFullscreen"
    >
      <svg viewBox="0 0 8 8" aria-hidden="true">
        <path d="M0 0h3v1H1v2H0zM5 0h3v3H7V1H5zM0 5h1v2h2v1H0zM7 5h1v3H5V7h2z" />
      </svg>
    </button>
  </div>
</template>

<style scoped>
.toggles {
  position: absolute;
  right: 1.2cqw;
  bottom: 1.2cqw;
  z-index: 3;
  display: flex;
  gap: 0.4cqw;
  opacity: 0.55;
  transition: opacity 0.2s;
}

.toggles.touch {
  top: 10px;
  right: calc(14px + var(--safe-right));
  bottom: auto;
  z-index: 5;
  gap: 8px;
  opacity: 0.85;
}

.touch button {
  width: 40px;
  height: 40px;
}

.compact button:not(:first-child, .fullscreen) {
  display: none;
}

.toggles:hover,
.toggles:focus-within {
  opacity: 1;
}

button {
  position: relative;
  display: grid;
  place-items: center;
  width: max(18px, 2.2cqw);
  height: max(18px, 2.2cqw);
  padding: 0;
  border: max(1px, 0.2cqw) solid #c9b48a66;
  border-radius: 3px;
  background: #000a;
  color: var(--ink);
  cursor: pointer;
}

svg {
  width: 60%;
  height: 60%;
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
