<script setup lang="ts">
import { drawKeyPad } from '~/game/art/keyPad/index'
import { DISPLAY, FACE, PAD_KEYS, type Box } from '~/game/art/keyPad/layout'
import type { PadView } from '~/game/hud'

const props = defineProps<{ pad: PadView }>()
const emit = defineEmits<{ digit: [digit: string]; erase: []; close: [] }>()

const PLACES = 4
const LABELS: Record<string, string> = { X: 'Close the pad', '<': 'Erase' }

const touch = useTouch()
const face = ref<HTMLCanvasElement | null>(null)
const shown = computed(() => props.pad.message || props.pad.typed.padEnd(PLACES, '_'))

const share = (part: number, whole: number) => `${(part / whole) * 100}%`

const placeOf = ({ x, y, width, height }: Box) => ({
  left: share(x, FACE.width),
  top: share(y, FACE.height),
  width: share(width, FACE.width),
  height: share(height, FACE.height),
})

function pressKey(id: string): void {
  if (id === 'X') {
    emit('close')
  } else if (id === '<') {
    emit('erase')
  } else {
    emit('digit', id)
  }
}

function closeOutside(): void {
  if (touch.value) {
    emit('close')
  }
}

onMounted(() => {
  const ctx = face.value?.getContext('2d')

  if (ctx) {
    drawKeyPad(ctx)
  }
})
</script>

<template>
  <div class="backdrop" @pointerdown.prevent.stop @click.self="closeOutside">
    <div class="pad" :class="pad.status" role="group" aria-label="Wall pad">
      <canvas ref="face" :width="FACE.width" :height="FACE.height" aria-hidden="true" />
      <output :class="{ message: pad.message }" :style="placeOf(DISPLAY)">{{ shown }}</output>
      <button
        v-for="key in PAD_KEYS"
        :key="key.id"
        type="button"
        tabindex="-1"
        data-quiet
        :aria-label="LABELS[key.id] ?? key.id"
        :style="placeOf(key)"
        @click="pressKey(key.id)"
      />
    </div>
    <button v-if="touch" type="button" class="back" data-quiet @click="emit('close')">
      ◄ Back
    </button>
    <p v-else class="hint"><kbd>E</kbd> Close</p>
  </div>
</template>

<style scoped>
.backdrop {
  --px: calc(0.3125 * var(--unit));
  position: absolute;
  z-index: 2;
  inset: 0;
  display: grid;
  align-content: center;
  justify-items: center;
  gap: calc(var(--px) * 5);
  background: radial-gradient(#020306d9, #020306f7 65%);
  font-family: VT323, monospace;
  animation: dim 0.2s ease-out;
}

.pad {
  position: relative;
  width: calc(var(--px) * 104);
  box-shadow: 0 0 calc(var(--px) * 30) #ffb45a26;
  animation: rise 0.25s ease-out;
}

.pad.right {
  box-shadow: 0 0 calc(var(--px) * 40) #5affa059;
}

canvas {
  display: block;
  width: 100%;
  image-rendering: pixelated;
}

output {
  position: absolute;
  display: grid;
  place-content: center;
  padding-left: 0.3em;
  box-sizing: border-box;
  color: #ffb45a;
  font-size: calc(var(--px) * 18);
  line-height: 1;
  letter-spacing: 0.3em;
  white-space: nowrap;
  text-shadow: 0 0 calc(var(--px) * 3) currentcolor;
}

output.message {
  padding: 0;
  font-size: calc(var(--px) * 9);
  letter-spacing: 0;
}

.right output {
  color: #5affa0;
}

.wrong output {
  color: #ff6a50;
  animation: shake 0.3s linear;
}

.hint {
  margin: 0;
  color: #c8ccd6;
  font-size: max(11px, calc(var(--px) * 6));
  line-height: 1;
}

kbd {
  padding: 0 0.3em;
  font: inherit;
  color: #ffe27a;
  border: max(1px, calc(var(--px) * 0.6)) solid #ffe27a;
  border-radius: var(--px);
}

button {
  position: absolute;
  padding: 0;
  border: 0;
  background: none;
  cursor: pointer;
}

button.back {
  left: calc(14px + var(--safe-left));
  bottom: 14px;
  height: 48px;
  padding: 0 18px;
  border: 2px solid #ffe27a;
  border-radius: 6px;
  background: #0a0507;
  color: #ffe27a;
  font:
    20px/1 VT323,
    monospace;
}

button:hover {
  background: #fff3;
}

button:active {
  background: #0004;
}

@keyframes dim {
  from {
    opacity: 0;
  }
}

@keyframes rise {
  from {
    transform: translateY(calc(var(--px) * 12));
  }
}

@keyframes shake {
  25%,
  75% {
    transform: translateX(calc(var(--px) * -2));
  }

  50% {
    transform: translateX(calc(var(--px) * 2));
  }
}

@media (prefers-reduced-motion: reduce) {
  .backdrop,
  .pad,
  .wrong output {
    animation: none;
  }
}
</style>
