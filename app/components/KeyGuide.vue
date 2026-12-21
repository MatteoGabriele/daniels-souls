<script setup lang="ts">
const KEYS = [
  ['A D / ← →', 'move'],
  ['Space / W', 'jump'],
  ['J / X', 'punch'],
  ['Land on a head', 'stomp'],
  ['K / Shift', 'dash'],
  ['F', 'Faith!'],
  ['Q', 'heal'],
  ['E', 'jukebox / door'],
]
</script>

<template>
  <ul class="keys">
    <li v-for="[key, label] in KEYS" :key="key">
      <kbd>{{ key }}</kbd> {{ label }}
    </li>
  </ul>
</template>

<style scoped>
.keys {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.8cqw 2cqw;
  max-width: 76cqw;
  margin: 0;
  padding: 0;
  list-style: none;
  color: var(--dim);
}

kbd {
  font: inherit;
  padding: 0;
  background: none;
  color: #ffe9a8;
}
</style>
