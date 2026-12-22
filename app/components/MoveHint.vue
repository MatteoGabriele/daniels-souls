<script setup lang="ts">
defineProps<{ on: boolean }>()
</script>

<template>
  <p class="move" :class="{ on }" aria-live="polite">
    <span><kbd>A</kbd><kbd>D</kbd> or <kbd>←</kbd><kbd>→</kbd> to move</span>
    <span><kbd>Space</kbd> to jump</span>
  </p>
</template>

<style scoped>
.move {
  position: absolute;
  left: 50%;
  bottom: 6%;
  display: flex;
  gap: 3cqw;
  margin: 0;
  transform: translateX(-50%);
  white-space: nowrap;
  font: max(11px, 2.1cqw) VT323, monospace;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: #f4ead6;
  text-shadow: 0 0 0.8cqw #000, 0.15cqw 0.15cqw 0 #000;
  opacity: 0;
  transition: opacity 0.6s;
}

.move.on {
  opacity: 1;
  animation: breathe 2.4s ease-in-out 0.6s infinite;
}

kbd {
  margin: 0 0.3cqw;
  padding: 0 0.6cqw;
  font: inherit;
  line-height: 1.2;
  color: #ffe27a;
  background: #000;
  border: max(1px, 0.25cqw) solid #ffe27a;
  border-radius: 0.4cqw;
  text-shadow: none;
}

@keyframes breathe {
  50% {
    opacity: 0.6;
  }
}
</style>
