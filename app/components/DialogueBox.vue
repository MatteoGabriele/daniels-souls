<script setup lang="ts">
import type { Dialogue } from '~/game/hud'

const props = defineProps<{ dialogue: Dialogue }>()

const touch = useTouch()
const done = computed(() => props.dialogue.shown >= props.dialogue.text.length)
</script>

<template>
  <div v-if="dialogue.visible" class="dialogue" :class="{ aside: dialogue.isAside }" aria-live="polite">
    <b v-if="dialogue.speaker">{{ dialogue.speaker }}</b>
    <p>{{ dialogue.text.slice(0, dialogue.shown) }}<span class="rest">{{ dialogue.text.slice(dialogue.shown) }}</span></p>
    <i v-if="done" class="more" aria-hidden="true">{{ touch ? '▼' : 'Enter ▼' }}</i>
    <span v-if="!dialogue.learned" class="hint">{{ touch ? 'Tap to continue' : 'Press Enter to continue' }}</span>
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
  padding: 1.1cqw 1.8cqw 2.6cqw;
  box-sizing: border-box;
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

.aside {
  left: 28cqw;
  top: 10.8cqw;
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
  overflow-wrap: break-word;
}

.rest {
  visibility: hidden;
}

.more {
  position: absolute;
  right: 1.6cqw;
  bottom: 0.8cqw;
  line-height: 1;
  font-style: normal;
  font-size: 0.7em;
  animation: blink 0.8s steps(1) infinite;
}

.hint {
  position: absolute;
  left: 50%;
  top: calc(100% + 1.6cqw);
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: 0.9em;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #f4ead6;
  text-shadow: 0 0 0.8cqw #000, 0 0 0.3cqw #000, 0.15cqw 0.15cqw 0 #000, -0.15cqw -0.15cqw 0 #000;
  animation: breathe 2.4s ease-in-out infinite;
}

@keyframes breathe {
  50% {
    opacity: 0.6;
  }
}

@keyframes blink {
  50% {
    opacity: 0;
  }
}
</style>
