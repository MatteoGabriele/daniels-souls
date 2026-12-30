<script setup lang="ts">
import { sounds } from '~/game/audio/sounds'
import { MOVE_CONTROLS, SYSTEM_CONTROLS, type MoveControl } from '~/game/controls'

const touch = useTouch()

const moves = computed<MoveControl[]>(() => {
  if (touch.value) {
    return MOVE_CONTROLS.map((control) => ({ ...control, ...TOUCH_MOVES[control.move] }))
  }

  return MOVE_CONTROLS
})

const system = computed(() => (touch.value ? TOUCH_SYSTEM : SYSTEM_CONTROLS))

const emit = defineEmits<{ close: [] }>()

const BACK = MOVE_CONTROLS.length
const STOPS = MOVE_CONTROLS.length + 1

const cursor = ref(0)
const shown = shallowRef<MoveControl | undefined>(moves.value[0])

function select(index: number): void {
  if (index === cursor.value) {
    return
  }

  cursor.value = index
  shown.value = moves.value[index] ?? shown.value
  sounds.menuMove()
}

function moveCursor(step: number): void {
  select((cursor.value + step + STOPS) % STOPS)
}

function handleKey(event: KeyboardEvent): void {
  if (event.code === 'ArrowUp' || event.code === 'KeyW') {
    moveCursor(-1)
  } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
    moveCursor(1)
  } else if (event.code === 'Space' && !event.repeat && cursor.value === BACK) {
    emit('close')
  }
}

defineExpose({ handleKey })
</script>

<template>
  <div class="controls" role="dialog" aria-label="Controls">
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
    >
      ◄ Back
    </button>
  </div>
</template>

<style scoped>
.controls {
  position: absolute;
  inset: 0;
  z-index: 4;
  padding: calc(4 * var(--unit)) calc(50cqw - calc(42 * var(--unit)));
  background: radial-gradient(ellipse at center, #1c0c12 0%, #080305 75%);
  font:
    max(10px, calc(2 * var(--unit)))/1.2 VT323,
    monospace;
  color: var(--ink);
}

h2 {
  margin: 0;
  text-align: center;
  font:
    600 max(16px, calc(3.4 * var(--unit)))/1 Cinzel,
    serif;
  letter-spacing: 0.08em;
  color: #f4ead6;
}

.columns {
  display: grid;
  grid-template-columns: calc(36 * var(--unit)) 1fr;
  align-items: start;
  gap: calc(5 * var(--unit));
  margin-top: calc(2.4 * var(--unit));
}

p,
ul {
  margin: 0;
  padding: 0;
  list-style: none;
}

.name {
  margin: calc(1.6 * var(--unit)) 0 calc(0.4 * var(--unit));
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
  height: calc(3.35 * var(--unit));
  padding: 0 calc(0.8 * var(--unit)) 0 calc(2.4 * var(--unit));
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
  left: calc(0.5 * var(--unit));
}

.system {
  margin-top: calc(0.9 * var(--unit));
  padding-top: calc(0.9 * var(--unit));
  border-top: max(1px, calc(0.15 * var(--unit))) solid #4a3428;
  font-size: 0.875em;
  color: var(--dim);
}

.system li {
  height: calc(2.5 * var(--unit));
}

button {
  position: absolute;
  left: calc(50cqw - calc(42.6 * var(--unit)));
  bottom: calc(3.2 * var(--unit));
  padding: 0.3em 0.4em;
  border: 0;
  background: none;
  font:
    max(12px, calc(2.3 * var(--unit)))/1 VT323,
    monospace;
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
