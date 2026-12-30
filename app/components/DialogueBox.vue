<script setup lang="ts">
import type { Dialogue } from '~/game/hud'

const props = defineProps<{ dialogue: Dialogue }>()

const touch = useTouch()
const done = computed(() => props.dialogue.shown >= props.dialogue.text.length)
</script>

<template>
  <div
    v-if="dialogue.visible"
    class="dialogue"
    :class="{ aside: dialogue.isAside, touch }"
    aria-live="polite"
  >
    <b v-if="dialogue.speaker">{{ dialogue.speaker }}</b>
    <p>
      {{ dialogue.text.slice(0, dialogue.shown)
      }}<span class="rest">{{ dialogue.text.slice(dialogue.shown) }}</span>
    </p>
    <i v-if="done" class="more" aria-hidden="true">{{ touch ? '▼' : 'Enter ▼' }}</i>
    <span v-if="!dialogue.learned" class="hint">{{
      touch ? 'Tap to continue' : 'Press Enter to continue'
    }}</span>
  </div>
</template>

<style scoped>
.dialogue {
  position: absolute;
  left: 50%;
  top: calc(9 * var(--unit));
  width: calc(46 * var(--unit));
  min-height: calc(7.5 * var(--unit));
  transform: translateX(-50%);
  padding: calc(1.1 * var(--unit)) calc(1.8 * var(--unit)) calc(2.6 * var(--unit));
  box-sizing: border-box;
  background: #000;
  color: #f4ead6;
  font:
    max(10px, calc(2.1 * var(--unit)))/1.15 VT323,
    monospace;
  text-shadow: none;
  border: max(2px, calc(0.4 * var(--unit))) solid #f4ead6;
  box-shadow:
    inset 0 0 0 max(2px, calc(0.4 * var(--unit))) #000,
    inset 0 0 0 max(3px, calc(0.7 * var(--unit))) #f4ead6,
    0 0 0 max(2px, calc(0.4 * var(--unit))) #000;
}

.touch {
  padding: 14px 20px 22px;
}

.touch .more {
  right: 16px;
  bottom: 10px;
}

.aside {
  left: calc(28 * var(--unit));
  top: calc(10.8 * var(--unit));
}

b {
  display: block;
  margin-bottom: calc(0.5 * var(--unit));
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
  right: calc(1.6 * var(--unit));
  bottom: calc(0.8 * var(--unit));
  line-height: 1;
  font-style: normal;
  font-size: 0.7em;
  animation: blink 0.8s steps(1) infinite;
}

.hint {
  position: absolute;
  left: 50%;
  top: calc(100% + calc(1.6 * var(--unit)));
  transform: translateX(-50%);
  white-space: nowrap;
  font-size: 0.9em;
  letter-spacing: 0.3em;
  text-transform: uppercase;
  color: #f4ead6;
  text-shadow:
    0 0 calc(0.8 * var(--unit)) #000,
    0 0 calc(0.3 * var(--unit)) #000,
    calc(0.15 * var(--unit)) calc(0.15 * var(--unit)) 0 #000,
    calc(-0.15 * var(--unit)) calc(-0.15 * var(--unit)) 0 #000;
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
