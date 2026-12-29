<script setup lang="ts">
const touch = useTouch()
</script>

<template>
  <div class="press">
    <span v-if="touch">Tap to start</span>
    <span v-else class="keys">Press Enter<small>or any key</small></span>
  </div>
</template>

<style scoped>
.press {
  font: max(14px, 2.4cqw) VT323, monospace;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #e9d7b7;
  animation: breathe 2.4s ease-in-out infinite;
}

.keys {
  display: grid;
  gap: 0.4cqw;
}

small {
  font-size: max(10px, 1.5cqw);
  letter-spacing: 0.25em;
  color: #c9b48f;
  opacity: 0.7;
}

@keyframes breathe {
  50% {
    opacity: 0.3;
  }
}
</style>
