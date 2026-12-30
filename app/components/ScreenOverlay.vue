<script setup lang="ts">
defineProps<{ title?: string; variant?: 'death' }>()
</script>

<template>
  <div class="overlay" :class="variant">
    <h2 v-if="title">{{ title }}</h2>
    <slot />
  </div>
</template>

<style scoped>
.overlay {
  position: absolute;
  inset: 0;
  z-index: 2;
  display: grid;
  place-items: center;
  align-content: center;
  gap: calc(1.6 * var(--unit));
  padding: calc(4 * var(--unit));
  text-align: center;
  background: #0b0507d9;
  font:
    max(13px, calc(2.6 * var(--unit)))/1.3 VT323,
    monospace;
  color: var(--ink);
}

h2 {
  margin: 0;
  font:
    600 max(22px, calc(6 * var(--unit)))/1 Cinzel,
    serif;
  color: #f4ead6;
}

.overlay :deep(p) {
  margin: 0;
  max-width: calc(62 * var(--unit));
  color: var(--dim);
  font:
    italic max(13px, calc(2.4 * var(--unit)))/1.35 Spectral,
    serif;
}

.overlay :deep(button) {
  font:
    max(16px, calc(2.6 * var(--unit)))/1 VT323,
    monospace;
  min-height: 44px;
  padding: 0.4em 1.1em;
  border-radius: 8px;
  border: 2px solid var(--gold);
  background: var(--gold);
  color: #1a0a10;
  cursor: pointer;
}

.overlay :deep(button:focus-visible) {
  outline: 3px solid #fff;
  outline-offset: 2px;
}

.death {
  background: linear-gradient(#0000, #000d 35%, #000d 65%, #0000);
}

.death h2 {
  font-size: max(30px, calc(10 * var(--unit)));
  color: #b8121f;
  text-shadow: 0 0 calc(2 * var(--unit)) #5a0008;
}
</style>
