<script setup lang="ts">
import type { PadView } from '~/game/hud'

const props = defineProps<{ pad: PadView }>()
const emit = defineEmits<{ digit: [digit: string]; erase: []; close: [] }>()

const DIGITS = [
  { digit: '1', letters: '' }, { digit: '2', letters: 'ABC' }, { digit: '3', letters: 'DEF' },
  { digit: '4', letters: 'GHI' }, { digit: '5', letters: 'JKL' }, { digit: '6', letters: 'MNO' },
  { digit: '7', letters: 'PQRS' }, { digit: '8', letters: 'TUV' }, { digit: '9', letters: 'WXYZ' },
]
const PLACES = 4

const shown = computed(() => props.pad.typed.padEnd(PLACES, '_'))
</script>

<template>
  <div class="pad" role="group" aria-label="Wall pad" @pointerdown.prevent.stop>
    <output :class="pad.status">{{ shown }}</output>
    <div class="keys">
      <button v-for="{ digit, letters } in DIGITS" :key="digit" type="button" tabindex="-1" data-quiet @click="emit('digit', digit)">
        {{ digit }}<small>{{ letters }}</small>
      </button>
      <button type="button" tabindex="-1" data-quiet aria-label="Close the pad" @click="emit('close')">X</button>
      <button type="button" tabindex="-1" data-quiet @click="emit('digit', '0')">0</button>
      <button type="button" tabindex="-1" data-quiet aria-label="Erase" @click="emit('erase')">&lt;</button>
    </div>
  </div>
</template>

<style scoped>
.pad {
  --px: 0.3125cqw;
  position: absolute;
  z-index: 2;
  left: 62%;
  top: 19%;
  width: calc(var(--px) * 66);
  padding: calc(var(--px) * 4);
  box-sizing: border-box;
  background: #b8beca;
  box-shadow:
    inset 0 var(--px) 0 #d8dde6,
    inset 0 calc(var(--px) * -1) 0 #7a8292,
    0 0 0 var(--px) #0e1016,
    0 0 0 100cqw #02030673;
  font-family: VT323, monospace;
}

output {
  display: block;
  margin-bottom: calc(var(--px) * 3);
  padding-left: 0.3em;
  background: #0a1410;
  color: #ffb45a;
  font-size: calc(var(--px) * 14);
  line-height: 1;
  letter-spacing: 0.3em;
  text-align: center;
}

output.right {
  color: #5affa0;
}

output.wrong {
  color: #ff6a50;
}

.keys {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: calc(var(--px) * 2);
}

button {
  display: grid;
  align-content: center;
  justify-items: center;
  height: calc(var(--px) * 14);
  padding: 0;
  border: 0;
  background: #e4e8ee;
  box-shadow: inset 0 calc(var(--px) * -1) 0 #7a8292;
  color: #14161c;
  font: calc(var(--px) * 9) / 0.75 VT323, monospace;
  cursor: pointer;
}

small {
  font-size: calc(var(--px) * 5.5);
  line-height: 0.8;
  color: #5a6272;
}

small:empty {
  display: none;
}

button:hover {
  background: #fff;
}

button:active {
  background: #ffb45a;
}
</style>
