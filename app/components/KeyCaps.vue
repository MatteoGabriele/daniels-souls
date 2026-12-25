<script setup lang="ts">
defineProps<{ keys: string[]; quiet?: boolean }>()
</script>

<template>
  <span class="caps" :class="{ quiet }"><kbd v-for="key in keys" :key="key">{{ key }}</kbd></span>
</template>

<style scoped>
.caps {
  display: inline-flex;
  gap: 0.3em;
}

kbd {
  min-width: 1.4em;
  padding: 0 0.35em;
  font: inherit;
  line-height: 1;
  text-align: center;
  color: #ffe27a;
  background: #2a1a14;
  border: max(1px, 0.18cqw) solid #a8823a;
  border-bottom: max(2px, 0.35cqw) solid #6a4a1c;
  border-radius: 0.3cqw;
}

.quiet kbd {
  color: #e0d0b4;
  background: none;
  border: max(1px, 0.12cqw) solid #6a5a4a;
}
</style>
