<script setup lang="ts">
import type { TypedParagraph } from '~/composables/useTypewriter'

defineProps<{ title: string; parts: TypedParagraph[] }>()

const touch = useTouch()
</script>

<template>
  <div class="typed" :class="{ touch }">
    <p class="chapter">{{ title }}</p>
    <div class="lines">
      <p v-for="(part, i) in parts" :key="i" :class="{ last: i === parts.length - 1 }">
        {{ part.typed }}<span v-if="part.next" class="next">{{ part.next }}</span
        ><span class="rest">{{ part.rest }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.typed {
  display: grid;
  justify-items: center;
  gap: calc(2.4 * var(--unit));
}

.typed .chapter {
  margin: 0;
  font:
    600 max(13px, calc(2.2 * var(--unit))) Cinzel,
    serif;
  font-style: normal;
  letter-spacing: 0.35em;
  text-transform: uppercase;
  color: #c9b48f;
}

.lines {
  display: grid;
  gap: calc(1.6 * var(--unit));
  max-width: calc(60 * var(--unit));
}

.typed .lines p {
  margin: 0;
  max-width: none;
  font:
    max(14px, calc(2.3 * var(--unit)))/1.2 VT323,
    monospace;
  font-style: normal;
  letter-spacing: 0.04em;
  --ink-color: #e9dcc4;
  color: var(--ink-color);
  white-space: pre-line;
}

.touch .lines {
  gap: calc(2.2 * var(--unit));
}

.typed.touch .lines p {
  line-height: 1.35;
}

.typed .lines .last {
  margin-top: calc(0.8 * var(--unit));
  --ink-color: var(--gold);
  text-shadow: 0 0 calc(1.4 * var(--unit)) #f2b63266;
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
