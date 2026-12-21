<script setup lang="ts">
defineEmits<{ wake: [] }>()
</script>

<template>
  <ScreenOverlay class="story">
    <p class="chapter">Chapter One: Club Tropicana</p>
    <p>The sun set over Club Tropicana and never rose again. The drinks are still free. The price is your soul.</p>
    <p>George paid it. They buried him out back, without a voice. The dead regulars carry the pieces of his soul. Rise. Take it back.</p>
    <button type="button" @click="$emit('wake')">Wake me up</button>
    <footer class="rules">
      <KeyGuide />
    </footer>
  </ScreenOverlay>
</template>

<style scoped>
.story {
  gap: 2.4cqw;
  padding-bottom: 12cqw;
  background: #030102;
}

.story .chapter {
  font: 600 max(13px, 2.2cqw) Cinzel, serif;
  font-style: normal;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #c9b48f;
}

.story button {
  margin-top: 1.6cqw;
}

.rules {
  position: absolute;
  bottom: 3cqw;
  left: 50%;
  translate: -50% 0;
  width: 76cqw;
  padding-top: 1.6cqw;
  border-top: 1px solid #c9b48f33;
  font: max(11px, 1.7cqw)/1.3 VT323, monospace;
  opacity: 0.8;
}
</style>
