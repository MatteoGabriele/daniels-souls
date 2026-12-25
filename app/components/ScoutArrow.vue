<script setup lang="ts">
import type { ScoutCount } from '~/game/scout'
import { drawSoulIcon } from '~/game/art/soul'

defineProps<{ count: ScoutCount; side: 'left' | 'right' }>()

const icon = ref<HTMLCanvasElement | null>(null)

onMounted(() => {
  if (icon.value) drawSoulIcon(icon.value)
})
</script>

<template>
  <div class="scout" :class="[side, { on: count.agents + count.souls > 0 }]">
    <i class="arrow" aria-hidden="true" />
    <div class="counts">
      <span v-show="count.agents > 0" class="agents" :aria-label="`${count.agents} agents to the ${side}`"><small>AI</small>{{ count.agents }}</span>
      <span v-show="count.souls > 0" class="lost" :aria-label="`${count.souls} Souls to the ${side}`"><canvas ref="icon" aria-hidden="true" />{{ count.souls }}</span>
    </div>
  </div>
</template>

<style scoped>
.scout {
  position: absolute;
  top: 46%;
  display: flex;
  gap: 0.8cqw;
  padding: 0.6cqw 1.6cqw 0.6cqw 0.8cqw;
  background: linear-gradient(90deg, #000c 60%, #0000);
  align-items: center;
  opacity: 0;
  transition: opacity 0.4s;
}

.scout.on {
  opacity: 0.9;
}

.left {
  left: 3cqw;
}

.right {
  right: 3cqw;
  flex-direction: row-reverse;
  padding: 0.6cqw 0.8cqw 0.6cqw 1.6cqw;
  background: linear-gradient(270deg, #000c 60%, #0000);
}

.arrow {
  width: 1.2cqw;
  height: 2.4cqw;
  background: #7dffc0;
  clip-path: polygon(0 40%, 33% 40%, 33% 20%, 66% 20%, 66% 0, 100% 0, 100% 100%, 66% 100%, 66% 80%, 33% 80%, 33% 60%, 0 60%);
}

.right .arrow {
  transform: scaleX(-1);
}

.counts {
  display: grid;
  gap: 0.4cqw;
  font: max(11px, 2.2cqw)/1 VT323, monospace;
}

.counts span {
  display: flex;
  gap: 0.5cqw;
  align-items: center;
}

.agents {
  color: #ff8a80;
}

.agents small {
  font-size: 0.8em;
}

.lost {
  color: #9ac4ff;
}

canvas {
  width: 1.1cqw;
  image-rendering: pixelated;
}
</style>
