<script setup lang="ts">
const props = defineProps<{ count: number; ready: boolean; urgent: boolean }>()

const label = computed(() => {
  if (props.count > 0) {
    return `${props.count} heals left. Press Q to heal.`
  }

  return 'No heals left. Rest at a SAVE station.'
})
</script>

<template>
  <div
    class="heal"
    :class="{ ready, urgent: ready && urgent, empty: count === 0 }"
    :aria-label="label"
  >
    <div class="slot">
      <FlaskIcon />
      <b>{{ count }}</b>
    </div>
    <span><kbd>Q</kbd>Heal</span>
  </div>
</template>

<style scoped>
.heal {
  position: absolute;
  left: 3cqw;
  bottom: 3cqw;
  display: flex;
  align-items: flex-end;
  gap: 1cqw;
}

.slot {
  position: relative;
  display: grid;
  place-items: center;
  width: 5.2cqw;
  height: 5.2cqw;
  box-sizing: border-box;
  background: radial-gradient(#1a2a24, #070a09);
  border: max(1px, 0.3cqw) solid #0c0608;
  box-shadow:
    0 0 0 max(1px, 0.25cqw) #8a7a5a,
    inset 0 0 1.2cqw #000;
}

.slot canvas {
  width: 2.9cqw;
  filter: drop-shadow(0 0 0.8cqw #00dc8288);
}

b {
  position: absolute;
  right: 0.3cqw;
  bottom: -0.2cqw;
  font:
    max(12px, 2.4cqw)/1 VT323,
    monospace;
  color: #fff;
}

span {
  display: flex;
  align-items: center;
  gap: 0.6cqw;
  color: #f4ead6;
}

kbd {
  padding: 0 0.5cqw;
  font: inherit;
  line-height: 1.1;
  color: #ffe27a;
  border: max(1px, 0.25cqw) solid #ffe27a;
  border-radius: 0.4cqw;
  text-shadow: none;
}

.ready .slot {
  box-shadow:
    0 0 0 max(1px, 0.25cqw) #00dc82,
    0 0 1cqw #00dc8288,
    inset 0 0 1.2cqw #000;
  animation: ready 1.4s ease-in-out infinite;
}

.urgent .slot {
  animation-duration: 0.6s;
}

.urgent span {
  animation: blink 0.6s steps(2) infinite;
}

.empty .slot canvas {
  opacity: 0.3;
  filter: grayscale(1);
}

.empty b {
  color: #e05a5a;
}

.empty span {
  opacity: 0.4;
}

@keyframes ready {
  50% {
    box-shadow:
      0 0 0 max(1px, 0.3cqw) #b8ffd9,
      0 0 3cqw #00dc82,
      inset 0 0 1.2cqw #000;
  }
}

@keyframes blink {
  50% {
    color: #ffe27a;
  }
}

@media (prefers-reduced-motion: reduce) {
  .ready .slot,
  .urgent span {
    animation: none;
  }
}
</style>
