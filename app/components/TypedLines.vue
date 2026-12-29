<script setup lang="ts">
import type { TypedParagraph } from '~/composables/useTypewriter'

defineProps<{ title: string; parts: TypedParagraph[] }>()
</script>

<template>
  <div class="typed">
    <p class="chapter">{{ title }}</p>
    <div class="lines">
      <p v-for="(part, i) in parts" :key="i" :class="{ last: i === parts.length - 1 }">
        {{ part.typed }}<span v-if="part.next" class="next">{{ part.next }}</span><span class="rest">{{ part.rest }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.typed {
  display: grid;
  justify-items: center;
  gap: min(2.4cqw, 4.3cqh);
}

.typed .chapter {
  margin: 0;
  font: 600 max(13px, 2.2cqw) Cinzel, serif;
  font-style: normal;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #c9b48f;
}

.lines {
  display: grid;
  gap: min(1.6cqw, 2.9cqh);
  max-width: 60cqw;
}

.typed .lines p {
  margin: 0;
  max-width: none;
  font: max(14px, 2.3cqw)/1.2 VT323, monospace;
  font-style: normal;
  letter-spacing: 0.04em;
  --ink-color: #e9dcc4;
  color: var(--ink-color);
  white-space: pre-line;
}

.typed .lines .last {
  margin-top: 0.8cqw;
  --ink-color: var(--gold);
  text-shadow: 0 0 1.4cqw #f2b63266;
}

.rest {
  visibility: hidden;
}

.next {
  color: transparent;
  text-shadow: none;
  background: var(--ink-color);
  animation: blink 0.8s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
