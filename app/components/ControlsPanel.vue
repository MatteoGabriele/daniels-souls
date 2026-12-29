<script setup lang="ts">
import { sounds } from '~/game/audio/sounds'
import { MOVE_CONTROLS, SYSTEM_CONTROLS, type MoveControl } from '~/game/controls'

const touch = useTouch()
const moves = computed<MoveControl[]>(() => (touch.value ? MOVE_CONTROLS.map((control) => ({ ...control, ...TOUCH_MOVES[control.move] })) : MOVE_CONTROLS))
const system = computed(() => (touch.value ? TOUCH_SYSTEM : SYSTEM_CONTROLS))

const emit = defineEmits<{ close: [] }>()

const BACK = MOVE_CONTROLS.length
const STOPS = MOVE_CONTROLS.length + 1

const cursor = ref(0)
const shown = shallowRef<MoveControl | undefined>(moves.value[0])

function select(index: number): void {
  if (index === cursor.value) return
  cursor.value = index
  shown.value = moves.value[index] ?? shown.value
  sounds.menuMove()
}

function moveCursor(step: number): void {
  select((cursor.value + step + STOPS) % STOPS)
}

function handleKey(event: KeyboardEvent): void {
  if (event.code === 'ArrowUp' || event.code === 'KeyW') moveCursor(-1)
  else if (event.code === 'ArrowDown' || event.code === 'KeyS') moveCursor(1)
  else if (event.code === 'Space' && !event.repeat && cursor.value === BACK) emit('close')
}

defineExpose({ handleKey })
</script>

<template>
  <div class="controls" :class="{ touch }" role="dialog" aria-label="Controls">
    <h2>Controls</h2>
    <div class="columns">
      <div v-if="shown" aria-live="polite">
        <MovePreview :key="shown.move" :move="shown.move" />
        <p class="name">{{ shown.label }}</p>
        <p class="hint">{{ shown.hint }}</p>
      </div>
      <div>
        <ul class="moves">
          <li
            v-for="(control, index) in moves"
            :key="control.move"
            :class="{ selected: index === cursor }"
            :aria-current="index === cursor"
            @pointerenter="select(index)"
          >
            {{ control.label }}
            <span class="how">
              <small v-if="control.note">{{ control.note }}</small>
              <KeyCaps v-if="control.keys.length" :keys="control.keys" />
            </span>
          </li>
        </ul>
        <ul class="system">
          <li v-for="{ label, keys } in system" :key="label">
            {{ label }} <KeyCaps :keys="keys" quiet />
          </li>
        </ul>
      </div>
    </div>
    <button
      type="button"
      :class="{ selected: cursor === BACK }"
      @pointerenter="select(BACK)"
      @focus="select(BACK)"
      @pointerdown.prevent
      @click="emit('close')"
    >◄ Back</button>
  </div>
</template>

<style scoped>
.controls {
  position: absolute;
  inset: 0;
  z-index: 4;
  padding: 4cqw 8cqw;
  background: radial-gradient(ellipse at center, #1c0c12 0%, #080305 75%);
  font: max(10px, 2cqw)/1.2 VT323, monospace;
  color: var(--ink);
}

.touch {
  padding-top: 2cqw;
}

h2 {
  margin: 0;
  text-align: center;
  font: 600 max(16px, 3.4cqw)/1 Cinzel, serif;
  letter-spacing: 0.08em;
  color: #f4ead6;
}

.columns {
  display: grid;
  grid-template-columns: 36cqw 1fr;
  align-items: start;
  gap: 5cqw;
  margin-top: 2.4cqw;
}

.touch .columns {
  grid-template-columns: min(36cqw, 68cqh) 1fr;
}

p,
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.name {
  margin: 1.6cqw 0 0.4cqw;
  font-size: 1.6em;
  line-height: 1;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.hint,
small {
  color: var(--dim);
}

small {
  font-size: 0.85em;
}

li {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: min(3.35cqw, 7.2cqh);
  padding: 0 0.8cqw 0 2.4cqw;
}

.how {
  display: flex;
  align-items: center;
  gap: 0.4em;
}

.selected {
  background: #3a2018;
  color: #ffe27a;
}

li.selected::before {
  content: '►';
  position: absolute;
  left: 0.5cqw;
}

.system {
  margin-top: 0.9cqw;
  padding-top: 0.9cqw;
  border-top: max(1px, 0.15cqw) solid #4a3428;
  font-size: 0.875em;
  color: var(--dim);
}

.system li {
  height: min(2.5cqw, 5.2cqh);
}

button {
  position: absolute;
  left: 7.4cqw;
  bottom: 3.2cqw;
  padding: 0.3em 0.4em;
  border: 0;
  background: none;
  font: max(12px, 2.3cqw)/1 VT323, monospace;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--dim);
  cursor: pointer;
}

button.selected {
  background: #3a2018;
  color: #ffe27a;
}

button:focus-visible {
  outline: 2px solid var(--gold);
}
</style>
