<script setup lang="ts">
import { drawSoulIcon } from '~/game/art/soul'

const props = defineProps<{ souls: number; pulse: number }>()

const touch = useTouch()
const counter = ref<HTMLElement | null>(null)
const icon = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (icon.value) drawSoulIcon(icon.value)
})

watch(
  () => props.pulse,
  () => {
    const element = counter.value
    if (!element) return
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
  right: 3cqw;
  bottom: 4.2cqw;
  display: flex;
  gap: 1cqw;
  align-items: center;
  padding: 0.3cqw 1cqw;
  background: linear-gradient(90deg, #0000, #000b 30%);
  border-bottom: max(1px, 0.25cqw) solid #8a7a5a88;
}

.touch {
  top: 12px;
  right: calc(var(--toggles-width) + 24px + var(--safe-right));
  bottom: auto;
}

canvas {
  width: 1.6cqw;
  image-rendering: pixelated;
  filter: drop-shadow(0 0 0.8cqw #3a7cff);
}

b {
  min-width: 2cqw;
  text-align: right;
  font: max(12px, 2.8cqw)/1 VT323, monospace;
  color: #ffe9a8;
}

small {
  font-size: max(10px, 1.8cqw);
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
