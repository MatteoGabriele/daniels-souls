<script setup lang="ts">
import type { Bubble } from '~/game/hud'

defineProps<{ bubble: Bubble; speaker?: string; loud?: boolean }>()
</script>

<template>
  <div
    v-if="bubble.visible"
    class="bubble"
    :class="{ loud }"
    :style="{ left: `${bubble.x}%`, top: `${bubble.y}%`, '--at': `${bubble.x}cqw` }"
  >
    <b v-if="speaker">{{ speaker }}</b>
    <p>{{ bubble.text }}</p>
  </div>
</template>

<style scoped>
.bubble {
  --px: max(2px, calc(0.4 * var(--unit)));
  --ink: #1a0f12;
  --paper: #f6eedc;
  --shade: #d8c9a8;
  --shift: min(max(-50%, 1cqw - var(--at)), 99cqw - var(--at) - 100%);
  position: absolute;
  z-index: 1;
  transform: translate(var(--shift), calc(-100% - var(--px) * 4));
  width: max-content;
  max-width: calc(46 * var(--unit));
  padding: 0.15em 0.55em 0.25em;
  background: var(--paper);
  color: var(--ink);
  font:
    max(11px, calc(2.6 * var(--unit)))/1.05 VT323,
    monospace;
  text-shadow: none;
  box-shadow:
    inset 0 calc(var(--px) * -1) 0 var(--shade),
    0 calc(var(--px) * -1) 0 var(--ink),
    0 var(--px) 0 var(--ink),
    calc(var(--px) * -1) 0 0 var(--ink),
    var(--px) 0 0 var(--ink);
  filter: drop-shadow(var(--px) var(--px) 0 #000a);
  pointer-events: none;
}

.bubble::before,
.bubble::after {
  content: '';
  position: absolute;
  top: 100%;
}

.bubble::before {
  left: calc(var(--shift) * -1 - var(--px) * 2);
  width: calc(var(--px) * 4);
  height: calc(var(--px) * 4);
  background: var(--ink);
  clip-path: polygon(
    0 0,
    100% 0,
    100% 25%,
    75% 25%,
    75% 50%,
    50% 50%,
    50% 75%,
    25% 75%,
    25% 100%,
    0 100%
  );
}

.bubble::after {
  left: calc(var(--shift) * -1 - var(--px));
  width: calc(var(--px) * 2);
  height: calc(var(--px) * 2);
  background: var(--shade);
  clip-path: polygon(0 0, 100% 0, 100% 50%, 50% 50%, 50% 100%, 0 100%);
}

b {
  display: block;
  color: #8a1a2a;
  font-weight: 400;
}

p {
  margin: 0;
}

.loud {
  font-size: max(12px, calc(3 * var(--unit)));
  letter-spacing: 0.04em;
}
</style>
