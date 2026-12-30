<script setup lang="ts">
import { drawSoulIcon } from '~/game/art/soul'

const props = defineProps<{ souls: number; pulse: number }>()

const touch = useTouch()
const counter = ref<HTMLElement | null>(null)
const icon = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (icon.value) {
    drawSoulIcon(icon.value)
  }
})

watch(
  () => props.pulse,
  () => {
    const element = counter.value

    if (!element) {
      return
    }

    element.classList.remove('pop')
    void element.offsetWidth
    element.classList.add('pop')
  },
)
</script>

<template>
  <div ref="counter" class="souls" :class="{ touch }" :aria-label="`${souls} Souls`">
    <canvas ref="icon" aria-hidden="true" />
    <b>{{ souls }}</b>
    <small>Souls</small>
  </div>
</template>

<style scoped>
.souls {
  position: absolute;
  right: calc(3 * var(--unit));
  bottom: calc(4.2 * var(--unit));
  display: flex;
  gap: calc(1 * var(--unit));
  align-items: center;
  padding: calc(0.3 * var(--unit)) calc(1 * var(--unit));
  background: linear-gradient(90deg, #0000, #000b 30%);
  border-bottom: max(1px, calc(0.25 * var(--unit))) solid #8a7a5a88;
}

.touch {
  top: calc(6.2 * var(--unit));
  left: calc(32 * var(--unit) + var(--safe-left));
  right: auto;
  bottom: auto;
  padding: 0;
  background: none;
  border: 0;
}

canvas {
  width: calc(1.6 * var(--unit));
  image-rendering: pixelated;
  filter: drop-shadow(0 0 calc(0.8 * var(--unit)) #3a7cff);
}

b {
  min-width: calc(2 * var(--unit));
  text-align: right;
  font:
    max(12px, calc(2.8 * var(--unit)))/1 VT323,
    monospace;
  color: #ffe9a8;
}

small {
  font-size: max(10px, calc(1.8 * var(--unit)));
  color: #c9b48a;
}

.pop {
  animation: pop 0.25s;
}

@keyframes pop {
  50% {
    transform: scale(1.2);
  }
}
</style>
