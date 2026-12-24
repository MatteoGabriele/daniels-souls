<script setup lang="ts">
defineProps<{ best: number | null }>()
defineEmits<{ start: [] }>()
</script>

<template>
  <button type="button" class="speedrun" @click.stop="$emit('start')">
    <kbd>R</kbd> Speedrun <small v-if="best !== null">Best {{ formatRunTime(best) }}</small>
  </button>
</template>

<style scoped>
.overlay .speedrun {
  display: flex;
  align-items: center;
  gap: 0.6em;
  min-height: 0;
  padding: 0.3em 0.6em;
  border: 0;
  background: none;
  font: max(12px, 1.8cqw)/1 VT323, monospace;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: #c9b48f;
  opacity: 0.75;
  transition: opacity 0.2s;
}

.overlay .speedrun:hover,
.overlay .speedrun:focus-visible {
  opacity: 1;
}

kbd {
  padding: 0 0.35em;
  border: 1px solid currentColor;
  border-radius: 3px;
  background: none;
  font: inherit;
  letter-spacing: 0;
  color: #ffe27a;
}

small {
  font-size: inherit;
  letter-spacing: 0.1em;
  color: #ffe9a8;
}
</style>
