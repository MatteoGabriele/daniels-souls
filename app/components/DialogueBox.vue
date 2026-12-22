<script setup lang="ts">
import type { Dialogue } from '~/game/hud'

const props = defineProps<{ dialogue: Dialogue }>()

const done = computed(() => props.dialogue.shown >= props.dialogue.text.length)
</script>

<template>
  <div v-if="dialogue.visible" class="dialogue" aria-live="polite">
    <b>{{ dialogue.speaker }}</b>
    <p>{{ dialogue.text.slice(0, dialogue.shown) }}<span class="rest">{{ dialogue.text.slice(dialogue.shown) }}</span></p>
    <i v-if="done" class="more" aria-hidden="true">Enter ▼</i>
  </div>
</template>

<style scoped>
.dialogue {
  position: absolute;
  left: 50%;
  top: 9cqw;
  width: 46cqw;
  min-height: 7.5cqw;
  transform: translateX(-50%);
  padding: 1.1cqw 1.8cqw;
  background: #000;
  color: #f4ead6;
  font: max(10px, 2.1cqw)/1.15 VT323, monospace;
  text-shadow: none;
  border: max(2px, 0.4cqw) solid #f4ead6;
  box-shadow:
    inset 0 0 0 max(2px, 0.4cqw) #000,
    inset 0 0 0 max(3px, 0.7cqw) #f4ead6,
    0 0 0 max(2px, 0.4cqw) #000;
}

b {
  display: block;
  margin-bottom: 0.5cqw;
  color: var(--gold);
  font-weight: 400;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

p {
  margin: 0;
}

.rest {
  visibility: hidden;
}

.more {
  position: absolute;
  right: 1.6cqw;
  bottom: 0.9cqw;
  font-style: normal;
  font-size: 0.7em;
  animation: blink 0.8s steps(1) infinite;
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
