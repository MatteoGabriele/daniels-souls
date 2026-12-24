<script setup lang="ts">
const emit = defineEmits<{ close: [] }>()

const KEYS = [
  ['A D / ← →', 'walk'],
  ['Space / W / Z', 'jump'],
  ['J / X', 'punch'],
  ['← ← / → →', 'dash'],
  ['Land on a head', 'stomp'],
  ['F', 'Nitro'],
  ['Q', 'heal'],
  ['E', 'interact'],
  ['Enter', 'next line'],
  ['P / Esc', 'pause'],
  ['M', 'sound'],
  ['H', 'controls'],
]
</script>

<template>
  <div class="controls" role="dialog" aria-label="Controls">
    <h2>Controls</h2>
    <dl>
      <template v-for="[key, label] in KEYS" :key="key">
        <dt><kbd>{{ key }}</kbd></dt>
        <dd>{{ label }}</dd>
      </template>
    </dl>
    <button type="button" @pointerdown.prevent @click="emit('close')">Back <kbd>H</kbd></button>
  </div>
</template>

<style scoped>
.controls {
  position: absolute;
  inset: 0;
  z-index: 4;
  display: grid;
  place-items: center;
  align-content: center;
  gap: 2cqw;
  background: #0b0507ee;
  font: max(13px, 2.6cqw)/1.3 VT323, monospace;
  color: var(--ink);
}

h2 {
  margin: 0;
  font: 600 max(20px, 4.4cqw)/1 Cinzel, serif;
  color: #f4ead6;
}

dl {
  display: grid;
  grid-template-columns: auto auto;
  gap: 0.5cqw 2.4cqw;
  margin: 0;
}

dt {
  text-align: right;
}

dd {
  margin: 0;
  color: var(--dim);
  text-transform: uppercase;
  letter-spacing: 0.08em;
}

kbd {
  font: inherit;
  color: #ffe27a;
}

button {
  display: inline-flex;
  align-items: center;
  gap: 0.5em;
  font: max(14px, 2cqw)/1 VT323, monospace;
  min-height: 32px;
  padding: 0.25em 0.8em;
  border-radius: 6px;
  border: 2px solid var(--gold);
  background: var(--gold);
  color: #1a0a10;
  cursor: pointer;
}

button kbd {
  padding: 0 0.35em;
  border: 1px solid currentColor;
  border-radius: 3px;
  background: none;
  color: inherit;
  font-size: 0.85em;
  line-height: 1.2;
}

button:focus-visible {
  outline: 3px solid #fff;
  outline-offset: 2px;
}
</style>
